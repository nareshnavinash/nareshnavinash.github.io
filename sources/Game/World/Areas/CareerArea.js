import * as THREE from 'three/webgpu'
import { Game } from '../../Game.js'
import { color, float, Fn, luminance, max, mix, positionGeometry, step, texture, uniform, uv, vec4 } from 'three/tsl'
import gsap from 'gsap'
import { clamp } from 'three/src/math/MathUtils.js'
import { Area } from './Area.js'
import { displayRole } from '../../../data/currentTitle.js'

// Career entries derived from centralized resume.json
const resumeRes = await fetch('/data/resume.json')
const resumeData = await resumeRes.json()

const careerEntries = resumeData.career.positions
    .map((company) => {
        const roles = company.roles
        const earliest = roles.reduce((a, b) =>
            a.startYear + (a.startMonth - 1) / 12 < b.startYear + (b.startMonth - 1) / 12 ? a : b
        )
        const latest = roles.reduce((a, b) => {
            const aEnd = a.endYear ? a.endYear + (a.endMonth - 1) / 12 : Infinity
            const bEnd = b.endYear ? b.endYear + (b.endMonth - 1) / 12 : Infinity
            return aEnd > bEnd ? a : b
        })
        const role = displayRole(company.company, roles[0], true)
        return {
            company: company.company,
            role,
            start: earliest.startYear + (earliest.startMonth - 1) / 12,
            end: latest.endYear ? latest.endYear + (latest.endMonth - 1) / 12 : null
        }
    })
    .sort((a, b) => a.start - b.start)

export class CareerArea extends Area {
    constructor(references) {
        super(references)

        // Debug
        if (this.game.debug.active) {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: '💼 Career',
                expanded: false
            })
        }

        this.setSounds()
        this.setLines()
        this.setYears()
        this.setAchievement()
    }

    setSounds() {
        this.sounds = {}
        this.sounds.stoneOut = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideOut.mp3',
            autoplay: false,
            loop: false,
            volume: 0.3,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) => {
                item.positions[0].copy(line.origin)
                item.rate = 1.2 + line.index * 0.1
            }
        })
        this.sounds.stoneIn = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideIn.mp3',
            autoplay: false,
            loop: false,
            volume: 0.2,
            rate: 0.8,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) => {
                item.positions[0].copy(line.origin)
                // item.rate = 0.9 + Math.random() * 0.2
            }
        })
    }

    setLines() {
        this.lines = {}
        this.lines.items = []
        this.lines.activeElevation = 2.5
        this.lines.padding = 0.25

        const lineGroups = [...this.references.items.get('line')]

        // Timeline mapping (time <-> distance along the lane), shared with the year counter.
        // The current role gets a fixed stretch at the end so a recent start stays readable
        const TIMELINE_Z = 17
        const CURRENT_Z = 3
        const now = new Date()
        const currentYearFrac = now.getFullYear() + now.getMonth() / 12
        const careerStartFrac = careerEntries[0].start
        const currentEntries = careerEntries.filter((entry) => entry.end === null)
        const splitTime = currentEntries.length
            ? Math.min(...currentEntries.map((entry) => entry.start))
            : currentYearFrac
        const pastZ = currentEntries.length ? TIMELINE_Z - CURRENT_Z : TIMELINE_Z
        const pastYears = Math.max(splitTime - careerStartFrac, 1e-6)
        const currentYears = Math.max(currentYearFrac - splitTime, 1e-6)

        this.timeline = {
            length: TIMELINE_Z,
            startZ: this.references.items.get('year')[0].position.z,
            toZ: (time) =>
                time <= splitTime
                    ? ((time - careerStartFrac) / pastYears) * pastZ
                    : pastZ + (Math.min(time - splitTime, currentYears) / currentYears) * (TIMELINE_Z - pastZ),
            toTime: (z) =>
                z <= pastZ
                    ? careerStartFrac + (z / pastZ) * pastYears
                    : splitTime + ((z - pastZ) / (TIMELINE_Z - pastZ)) * currentYears
        }

        // The model only has 6 slabs: clone the latest one for any newer entries,
        // in the outer lane (free by then) and sorted after the baked ones
        const extraCount = careerEntries.length - lineGroups.length
        if (extraCount > 0) {
            const template = lineGroups.reduce((a, b) => (a.position.z < b.position.z ? a : b))
            const outerLaneX = Math.max(...lineGroups.map((group) => group.position.x))

            for (let i = 1; i <= extraCount; i++) {
                const group = template.clone(true)
                group.position.x = outerLaneX
                group.position.z = template.position.z - i
                group.userData = { ...template.userData, color: 'green' }
                template.parent.add(group)
                lineGroups.push(group)
            }
        }

        const colors = {
            blue: uniform(color('#5390ff')),
            orange: uniform(color('#ff8039')),
            purple: uniform(color('#b65fff')),
            green: uniform(color('#a2ffab'))
        }

        // First pass: collect and sort lines by Z position to determine chronological order
        const unsortedLines = []
        for (const group of lineGroups) {
            unsortedLines.push({
                group,
                originZ: group.position.z
            })
        }
        unsortedLines.sort((a, b) => b.originZ - a.originZ)

        // Second pass: create lines with correct career textures and sizes
        let lineIndex = 0
        for (const { group } of unsortedLines) {
            const line = {}
            line.group = group
            line.color = line.group.userData.color
            line.index = lineIndex

            // Override size and texture with actual career data
            // Place each slab at its real dates (baked lanes are kept, their roles don't overlap)
            if (lineIndex < careerEntries.length) {
                const entry = careerEntries[lineIndex]
                const startZ = this.timeline.toZ(entry.start)
                line.group.position.z = this.timeline.startZ - startZ
                line.size = this.timeline.toZ(entry.end ?? currentYearFrac) - startZ
                line.hasEnd = entry.end !== null
                line.texture = this.generateCareerTexture(entry.company, entry.role)
            } else {
                // More slabs than career entries: keep the slab but leave it blank
                line.size = parseFloat(line.group.userData.size)
                line.hasEnd = line.group.userData.hasEnd
                line.texture = this.generateCareerTexture('', '')
            }

            line.stone = line.group.children.find((child) => child.name.startsWith('stone'))
            line.stone.position.y = 0

            line.origin = line.group.position.clone()

            line.isIn = false
            line.isUp = false
            line.elevationTarget = 0
            line.offsetTarget = 0
            line.labelReveal = uniform(0)

            {
                line.textMesh = line.stone.children.find((child) => child.name.startsWith('careerText'))

                const material = new THREE.MeshLambertNodeMaterial({ transparent: true })

                const baseColor = colors[line.color]

                material.outputNode = Fn(() => {
                    const baseUv = uv().toVar()

                    step(baseUv.x, line.labelReveal).lessThan(0.5).discard()

                    const textureColor = texture(line.texture, baseUv)

                    const alpha = step(0.1, max(textureColor.r, textureColor.g))

                    const emissiveColor = baseColor.div(luminance(baseColor)).mul(1.7)

                    const maskColor = color('#251f2b')
                    const finalColor = mix(maskColor, emissiveColor, textureColor.r)

                    return vec4(finalColor, alpha)
                })()

                // Mesh
                line.textMesh.castShadow = false
                line.textMesh.receiveShadow = false
                line.textMesh.material = material
            }

            this.lines.items.push(line)
            lineIndex++
        }

        // Debug
        if (this.game.debug.active) {
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.blue.value, 'blue')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.orange.value, 'orange')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.purple.value, 'purple')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.green.value, 'green')
        }
    }

    generateCareerTexture(company, role) {
        const width = 480
        const height = 120
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')

        // Black background (invisible in shader)
        ctx.fillStyle = '#000000'
        ctx.fillRect(0, 0, width, height)

        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        // Company name in R channel → bright emissive colored text
        ctx.font = "700 38px 'Nunito', Arial, sans-serif"
        ctx.fillStyle = 'rgb(255, 0, 0)'
        ctx.fillText(company, width / 2, height * 0.38)

        // Role in G channel → dark subdued text
        let roleSize = 22
        ctx.font = `400 ${roleSize}px 'Nunito', Arial, sans-serif`
        while (roleSize > 12 && ctx.measureText(role).width > width - 24) {
            roleSize--
            ctx.font = `400 ${roleSize}px 'Nunito', Arial, sans-serif`
        }
        ctx.fillStyle = 'rgb(0, 255, 0)'
        ctx.fillText(role, width / 2, height * 0.72)

        const tex = new THREE.CanvasTexture(canvas)
        tex.flipY = false
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.generateMipmaps = false
        tex.wrapS = THREE.ClampToEdgeWrapping
        tex.wrapT = THREE.ClampToEdgeWrapping

        return tex
    }

    setYears() {
        this.year = {}
        this.year.group = this.references.items.get('year')[0]
        this.year.originZ = this.year.group.position.z
        this.year.size = this.timeline.length
        this.year.offsetTarget = 0
        this.year.start = 2015
        this.year.current = this.year.start

        //    Digit indexes
        //
        //      --- 0 ---
        //    |           |
        //    5           1
        //    |           |
        //      --- 6 ---
        //    |           |
        //    4           2
        //    |           |
        //      --- 3 ---

        const a = 255

        const digitData = new Uint8Array([
            a,
            a,
            a,
            a,
            a,
            a,
            0, // 0
            0,
            a,
            a,
            0,
            0,
            0,
            0, // 1
            a,
            a,
            0,
            a,
            a,
            0,
            a, // 2
            a,
            a,
            a,
            a,
            0,
            0,
            a, // 3
            0,
            a,
            a,
            0,
            0,
            a,
            a, // 4
            a,
            0,
            a,
            a,
            0,
            a,
            a, // 5
            a,
            0,
            a,
            a,
            a,
            a,
            a, // 6
            a,
            a,
            a,
            0,
            0,
            0,
            0, // 7
            a,
            a,
            a,
            a,
            a,
            a,
            a, // 8
            a,
            a,
            a,
            a,
            0,
            a,
            a // 9
        ])

        this.year.digitsTexture = new THREE.DataTexture(
            digitData,
            7,
            10,
            THREE.RedFormat,
            THREE.UnsignedByteType,
            THREE.UVMapping,
            THREE.ClampToEdgeWrapping,
            THREE.ClampToEdgeWrapping,
            THREE.NearestFilter,
            THREE.NearestFilter
        )
        this.year.digitsTexture.generateMipmaps = false
        this.year.digitsTexture.needsUpdate = true

        this.year.digits = []

        const digitMeshes = this.year.group.children.filter((child) => child.name.startsWith('digit'))

        for (const mesh of digitMeshes) {
            const digit = {}
            digit.mesh = mesh
            digit.indexUniform = uniform(0)

            const material = new THREE.MeshBasicNodeMaterial()
            material.outputNode = vec4(1.7)

            material.positionNode = Fn(() => {
                const barUv = uv(1).toVar()

                const uvY = digit.indexUniform.div(10).add(float(0.5).div(10))
                barUv.y.assign(uvY)

                const barActive = texture(this.year.digitsTexture, barUv).r

                const newPosition = positionGeometry.toVar()
                newPosition.y.subAssign(barActive.oneMinus())

                return newPosition
            })()

            digit.mesh.material = material

            this.year.digits.push(digit)
        }

        this.year.updateDigits = (year = 2025) => {
            const yearString = `${year}`
            let i = 0
            for (const digit of this.year.digits) {
                digit.indexUniform.value = parseInt(yearString[i])
                i++
            }
        }

        this.year.updateDigits(this.year.current)

        // // Test mesh
        // const mesh = new THREE.Mesh(
        //     new THREE.PlaneGeometry(2, 2),
        //     new THREE.MeshBasicMaterial({ map: this.year.digitsTexture, side: THREE.DoubleSide })
        // )
        // mesh.position.y = 4
        // mesh.position.z = -30
        // mesh.position.x = -10
        // this.game.scene.add(mesh)
    }

    setAchievement() {
        this.events.on('boundingIn', () => {
            this.game.achievements.setProgress('areas', 'career')
        })
    }

    update() {
        // Lines
        for (const line of this.lines.items) {
            const delta = line.origin.z - this.game.player.position.z

            // Is in
            if (delta > -this.lines.padding && delta < line.size + this.lines.padding * 2) {
                if (!line.isIn) {
                    line.isIn = true
                    gsap.to(line.labelReveal, {
                        value: 1,
                        duration: 1,
                        delay: 0.3,
                        overwrite: true,
                        ease: 'power2.inOut'
                    })
                }
            }

            // Is out
            else {
                if (line.isIn) {
                    line.isIn = false
                    gsap.to(line.labelReveal, { value: 0, duration: 1, overwrite: true, ease: 'power2.inOut' })
                }
            }

            // Elevation
            if (line.isIn) {
                if (!line.isUp) {
                    line.isUp = true
                    this.sounds.stoneOut.play(line)
                }
            } else {
                if (delta > line.size) {
                    if (line.hasEnd) {
                        if (line.isUp) {
                            line.isUp = false
                            gsap.delayedCall(0.3, () => {
                                this.sounds.stoneIn.play(line)
                            })
                        }
                    }
                } else {
                    if (line.isUp) {
                        line.isUp = false
                        gsap.delayedCall(0.3, () => {
                            this.sounds.stoneIn.play(line)
                        })
                    }
                }
            }

            line.elevationTarget = line.isUp ? this.lines.activeElevation : 0
            line.stone.position.y += (line.elevationTarget - line.stone.position.y) * this.game.ticker.deltaScaled * 3

            // Position
            if (line.isIn) {
                if (line.stone.position.y > 1) line.offsetTarget = -clamp(delta, 0, line.size)
            } else {
                // End
                if (delta > line.size) line.offsetTarget = -line.size
                // Start
                else line.offsetTarget = 0
            }

            line.stone.position.z += (line.offsetTarget - line.stone.position.z) * this.game.ticker.deltaScaled * 10
        }

        // Year
        const delta = this.year.originZ - this.game.player.position.z

        if (delta > this.year.size) this.year.offsetTarget = this.year.size
        else if (delta < 0) this.year.offsetTarget = 0
        else this.year.offsetTarget = delta

        const finalPositionZ = this.year.originZ - this.year.offsetTarget
        this.year.group.position.z += (finalPositionZ - this.year.group.position.z) * this.game.ticker.deltaScaled * 10

        const yearCurrent = Math.floor(this.timeline.toTime(this.year.offsetTarget))

        if (yearCurrent !== this.year.current) {
            this.year.current = yearCurrent
            this.year.updateDigits(this.year.current)
        }
    }
}
