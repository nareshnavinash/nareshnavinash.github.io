/* Voice + chat conversation with the site's AI, shared by /talk.html (the whole page) and the
   homepage's "Talk to me" pane. NareshTalk.create(cfg) wires one conversation to the elements
   found under cfg.root; cfg.prefix is put before every element id, cfg.pane turns on what only
   the pane has (start view, Voice off, second mic), cfg.isOpen says whether the pane is showing. */
;(function () {
    'use strict'
    function create(cfg) {
        cfg = cfg || {}
        var pane = !!cfg.pane,
            prefix = cfg.prefix || '',
            isOpen =
                cfg.isOpen ||
                function () {
                    return true
                }
        /* ---------- prepared questions (static/data/ai-cache.json) ----------
   question -> [chip label, group, extra match words, show as a chip] */
        var META = {
            'what are you building at Picari': [
                'What are you building at Picari?',
                'role',
                'building build now current currently today',
                1
            ],
            'what did you do at Picari': ['What did you do at Picari?', 'role', 'picari founding', 1],
            'what did you do at TestGorilla': ['What did you do at TestGorilla?', 'role', 'testgorilla', 1],
            'tell me about your Hopin role': ['Tell me about your Hopin role', 'role', 'hopin', 0],
            'describe your work at Freshworks': ['Describe your work at Freshworks', 'role', 'freshworks', 1],
            'TestGorilla experience': ['TestGorilla experience', 'role', 'testgorilla', 0],
            'what did you do at Vue.ai': ['What did you do at Vue.ai?', 'role', 'vue vueai', 0],
            'tell me about your Cognizant role': ['Tell me about your Cognizant role', 'role', 'cognizant', 0],
            'describe your work at WEInvest': ['Describe your work at WeInvest', 'role', 'weinvest', 0],
            'do you know Python': ['Do you know Python?', 'skills', 'python', 1],
            "what's your AI experience": ['What\u2019s your AI experience?', 'skills', 'ai', 1],
            'are you familiar with Kubernetes': ['Are you familiar with Kubernetes?', 'skills', 'kubernetes k8s', 1],
            'have you used Playwright': ['Have you used Playwright?', 'skills', 'playwright e2e', 1],
            'what tools do you use for CI/CD and automation': [
                'Which CI/CD and automation tools?',
                'skills',
                'cicd ci cd pipeline tools',
                0
            ],
            'do you have experience with TypeScript': ['Any experience with TypeScript?', 'skills', 'typescript', 1],
            'have you worked with AWS': ['Have you worked with AWS?', 'skills', 'aws cloud', 1],
            'how do you scale teams': ['How do you scale teams?', 'lead', 'scale team', 1],
            'your management approach': ['What\u2019s your management approach?', 'lead', 'leadership approach', 1],
            'mentorship philosophy': ['What\u2019s your mentorship philosophy?', 'lead', 'mentor', 1],
            'how do you build engineering culture': ['How do you build engineering culture?', 'lead', 'culture', 1],
            'how do you handle conflict': ['How do you handle conflict?', 'lead', 'conflict disagreement', 1],
            'tell me about team growth': ['Tell me about team growth', 'lead', 'growth team', 1],
            'is Naresh a good fit for VP Engineering': ['A good fit for VP Engineering?', 'you', 'vp fit', 0],
            'how large are his teams': ['How large are his teams?', 'lead', 'size team', 0],
            'startup vs scale-up experience': ['Startup or scale-up experience?', 'lead', 'startup scaleup', 1],
            'why should we hire you': ['Why should we hire you?', 'you', 'hire why fit', 1],
            'what certifications does he have': [
                'What certifications do you have?',
                'you',
                'certifications certified certificate',
                1
            ],
            'tell me about his AI experience': ['Tell me about his AI experience', 'skills', 'ai', 0],
            'summarize your experience': ['Summarize your experience', 'you', 'summarize', 0],
            'what makes you unique': ['What makes you unique?', 'you', 'unique', 1],
            'what are your top projects': ['What are your top projects?', 'you', 'projects top', 1],
            'show leadership principles': [
                'What are your leadership principles?',
                'lead',
                'leadership principles style',
                1
            ],
            'what technologies were used': ['What technologies were used?', 'skills', '', 0],
            'how large was the team': ['How large was the team?', 'lead', 'size team', 1],
            'what about the previous role': ['What about the previous role?', 'role', '', 0],
            'show me related projects': ['Show me related projects', 'you', '', 0],
            'where was this used': ['Where was this used?', 'you', '', 0],
            'tell me about yourself': ['Tell me about yourself', 'you', 'yourself', 1],
            'what is your current role': ['What is your current role?', 'role', 'currently', 0],
            'how many years of experience do you have': ['How many years of experience?', 'you', 'years', 1],
            'what kind of teams have you managed': [
                'What kind of teams have you managed?',
                'lead',
                'team leadership',
                0
            ],
            'what is your education background': ['What\u2019s your education background?', 'you', 'education', 1],
            'have you written any books': ['Have you written any books?', 'you', 'book', 1],
            'what are your open source projects': [
                'What are your open source projects?',
                'you',
                'opensource oss github repos',
                1
            ],
            'what do you write about on Medium': ['What do you write about on Medium?', 'you', 'write medium', 1],
            'what is your tech stack': ['What is your tech stack?', 'skills', 'stack technologies', 1],
            'are you available for hire': [
                'Are you available for hire?',
                'you',
                'available hire opportunities looking',
                1
            ],
            'what industries have you worked in': [
                'What industries have you worked in?',
                'you',
                'industries industry domain',
                0
            ],
            'describe your software engineering and delivery expertise': [
                'Your engineering and delivery expertise?',
                'skills',
                'delivery software engineering expertise',
                1
            ],
            'what is your experience with CI/CD': ['What is your experience with CI/CD?', 'skills', 'cicd ci cd', 0],
            'how do you approach automation': ['How do you approach automation?', 'skills', 'automation', 1],
            'tell me about your Docker experience': [
                'Tell me about your Docker experience',
                'skills',
                'docker containers',
                0
            ]
        }
        /* chip order; prepared questions not listed here follow in file order */
        var FIRST = [
            'tell me about yourself',
            'what are you building at Picari',
            'what did you do at TestGorilla',
            "what's your AI experience",
            'how do you scale teams',
            'why should we hire you',
            'are you available for hire',
            'show leadership principles',
            'describe your work at Freshworks',
            'mentorship philosophy',
            'how do you approach automation',
            'do you know Python',
            'do you have experience with TypeScript',
            'have you used Playwright',
            'how do you build engineering culture',
            'tell me about team growth',
            'startup vs scale-up experience',
            'how large was the team',
            'how many years of experience do you have',
            'what is your education background',
            'have you written any books',
            'what do you write about on Medium',
            'what makes you unique',
            'describe your software engineering and delivery expertise',
            'what did you do at Picari'
        ]
        var DATA = [],
            INDEX = [],
            DF = {},
            ORDER = []
        var ROLE = { 'Founding Engineer at Picari': 'Founding Engineer / Engineering Manager at Picari' }
        function guessLabel(q) {
            var s = q.charAt(0).toUpperCase() + q.slice(1)
            return /^(what|how|why|who|where|when|which|do|does|did|is|are|have|has|can|any)\b/i.test(q) &&
                !/[?.!]$/.test(q)
                ? s + '?'
                : s
        }
        function srcLabels(list) {
            var out = []
            ;(list || []).forEach(function (s) {
                var l = s && (typeof s === 'string' ? s : s.label || s.section)
                if (!l) return
                l = ROLE[l] || l
                if (out.indexOf(l) < 0 && out.length < 4) out.push(l)
            })
            return out
        }
        /* Display rules for every answer, prepared or live: the "5 to 30" team-size line is
   not confirmed (REDESIGN-PLAN.md), and no email address or phone number is shown. */
        var BANNED = /5 to 30/
        function clean(md) {
            return String(md == null ? '' : md)
                .split('\n')
                .map(function (line) {
                    line = line
                        .replace(/[\w.+-]+@[\w-]+\.[\w.-]*[a-z]/gi, 'the contact links on the site')
                        .replace(/\+?\d[\d\s().-]{8,}\d/g, function (m) {
                            return m.replace(/\D/g, '').length >= 10 ? 'the contact links on the site' : m
                        })
                    if (!BANNED.test(line)) return line.replace(/\s+$/, '')
                    var m = line.match(/^(\s*[-*]\s+)?(.*)$/)
                    var kept = m[2].split(/([.!?]["\u201d\u2019)*]*\s+)/),
                        out = ''
                    for (var i = 0; i < kept.length; i += 2) {
                        if (!BANNED.test(kept[i])) out += kept[i] + (kept[i + 1] || '')
                    }
                    out = out.trim()
                    return out ? (m[1] || '') + out : null
                })
                .filter(function (l) {
                    return l !== null
                })
                .join('\n')
                .trim()
        }
        var $ = function (s) {
            return document.querySelector(s.replace(/^#/, '#' + prefix))
        }
        var body = cfg.root || document.body,
            root = body,
            log = $('#log'),
            interimEl = $('#interim'),
            chipsEl = $('#chips'),
            suggCap = $('#suggcap'),
            form = $('#ask'),
            input = $('#q'),
            micBtn = $('#mic'),
            handsBtn = $('#hands'),
            muteBtn = $('#mute'),
            stopBtn = $('#stop'),
            gearBtn = $('#gear'),
            vset = $('#vset'),
            voiceSel = $('#voice'),
            rateIn = $('#rate'),
            rateOut = $('#rateout'),
            statusText = $('#statustext'),
            notice = $('#notice'),
            mic2 = $('#mic2'),
            voffBtn = $('#voff'),
            mt = $('#mt'),
            calmEl = $('#calm'),
            voff = false,
            recOff = false,
            chipList = []

        /* ---------- capabilities ---------- */
        var REC = window.SpeechRecognition || window.webkitSpeechRecognition || null
        var synth =
            'speechSynthesis' in window &&
            window.speechSynthesis &&
            typeof window.SpeechSynthesisUtterance === 'function'
                ? window.speechSynthesis
                : null
        var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }
        if (!REC) body.classList.add('no-rec')
        if (!synth) body.classList.add('no-tts')

        /* ---------- text helpers ---------- */
        function esc(s) {
            return String(s)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;')
        }
        function inline(s) {
            return esc(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, ''))
                .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*([^*\s][^*]*?)\*/g, '<em>$1</em>')
        }
        function plain(s) {
            return s
                .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
                .replace(/\*+/g, '')
                .replace(/\|/g, ' ')
                .replace(/[`_#>]/g, '')
                .replace(/\u2011/g, '-')
                .replace(/[\u202f\u00a0]/g, ' ')
                .replace(/\s*[\u2014]\s*/g, ', ')
                .replace(/\s*\u2013\s*/g, ' to ')
                .replace(/~(?=\d)/g, 'about ')
                .replace(/\s+/g, ' ')
                .trim()
        }
        function splitSentences(t) {
            var out = [],
                start = 0,
                i,
                n = t.length
            for (i = 0; i < n; i++) {
                var c = t[i]
                if (c === '.' || c === '!' || c === '?') {
                    var j = i + 1
                    while (j < n && /["\u201d\u2019)*\]]/.test(t[j])) j++
                    if (j >= n) {
                        break
                    }
                    if (/\s/.test(t[j])) {
                        var k = j
                        while (k < n && /\s/.test(t[k])) k++
                        if (k < n && /[A-Z\u201c"*(]/.test(t[k])) {
                            out.push(t.slice(start, j))
                            start = k
                            i = k - 1
                        }
                    }
                }
            }
            if (start < n) out.push(t.slice(start))
            // keep bold markers balanced inside a sentence; glue fragments
            var res = []
            for (i = 0; i < out.length; i++) {
                var s = out[i]
                while ((s.match(/\*\*/g) || []).length % 2 && i + 1 < out.length) {
                    s += ' ' + out[++i]
                }
                if (res.length && plain(s).length < 4) res[res.length - 1] += ' ' + s
                else res.push(s)
            }
            return res
        }
        /* markdown (paragraphs, bullet lists, bold, italic) -> safe DOM with one span per sentence */
        function renderAnswer(md, bodyEl) {
            var lines = clean(md).split('\n'),
                ul = null,
                items = []
            function sentInto(el, text) {
                splitSentences(text).forEach(function (s, idx) {
                    if (idx) el.appendChild(document.createTextNode(' '))
                    var sp = document.createElement('span')
                    sp.className = 's'
                    sp.innerHTML = inline(s)
                    el.appendChild(sp)
                    var say = plain(s)
                    if (say) items.push({ el: sp, text: say })
                })
            }
            lines.forEach(function (line) {
                var t = line.trim()
                if (!t) {
                    ul = null
                    return
                }
                var m = t.match(/^(?:[-*\u2022]|\d+[.)])\s+(.*)$/)
                if (m) {
                    if (!ul) {
                        ul = document.createElement('ul')
                        bodyEl.appendChild(ul)
                    }
                    var li = document.createElement('li')
                    sentInto(li, m[1])
                    ul.appendChild(li)
                } else {
                    ul = null
                    var p = document.createElement('p')
                    sentInto(p, t.replace(/^#+\s*/, ''))
                    bodyEl.appendChild(p)
                }
            })
            return items
        }

        /* ---------- matcher ---------- */
        var STOP = {}
        'a an the is are was were am be been do does did done you your yours youre he his him hes she they naresh nareshs sekar i me my mine we us our tell about what whats which who whom how have has had having with of to in at on for and or any some can could would should will please describe show give explain there it its this that these those s t re ve m as from by so much many more most very just know knows get got like also if then than not no yes hi hello hey thanks thank ok okay let lets talk say said want wanted wondering curious kind sort thing things bit little really actually something anything'
            .split(' ')
            .forEach(function (w) {
                STOP[w] = 1
            })
        var SYN = {
            work: 'experience',
            works: 'experience',
            worked: 'experience',
            working: 'experience',
            job: 'experience',
            jobs: 'experience',
            role: 'experience',
            roles: 'experience',
            position: 'experience',
            career: 'experience',
            experiences: 'experience',
            experienced: 'experience',
            time: 'experience',
            ml: 'ai',
            llm: 'ai',
            llms: 'ai',
            agents: 'ai',
            agent: 'ai',
            genai: 'ai',
            artificialintelligence: 'ai',
            machinelearning: 'ai',
            ts: 'typescript',
            py: 'python',
            teams: 'team',
            squad: 'team',
            squads: 'team',
            people: 'team',
            engineers: 'team',
            reports: 'team',
            scaling: 'scale',
            scaled: 'scale',
            scales: 'scale',
            grow: 'growth',
            growing: 'growth',
            grew: 'growth',
            grown: 'growth',
            large: 'size',
            big: 'size',
            headcount: 'size',
            sized: 'size',
            mentoring: 'mentor',
            mentorship: 'mentor',
            mentored: 'mentor',
            mentors: 'mentor',
            coach: 'mentor',
            coaching: 'mentor',
            cultures: 'culture',
            degree: 'education',
            degrees: 'education',
            university: 'education',
            college: 'education',
            study: 'education',
            studied: 'education',
            school: 'education',
            educated: 'education',
            qualification: 'education',
            qualifications: 'education',
            books: 'book',
            author: 'book',
            authored: 'book',
            writes: 'write',
            writing: 'write',
            written: 'write',
            wrote: 'write',
            published: 'write',
            publish: 'write',
            blog: 'medium',
            blogs: 'medium',
            blogging: 'medium',
            articles: 'medium',
            article: 'medium',
            posts: 'medium',
            year: 'years',
            long: 'years',
            different: 'unique',
            uniqueness: 'unique',
            standout: 'unique',
            strengths: 'unique',
            strength: 'unique',
            special: 'unique',
            automate: 'automation',
            automated: 'automation',
            automating: 'automation',
            startups: 'startup',
            scaleups: 'scaleup',
            lead: 'leadership',
            leader: 'leadership',
            leading: 'leadership',
            leads: 'leadership',
            manage: 'leadership',
            management: 'leadership',
            manager: 'leadership',
            managing: 'leadership',
            principle: 'principles',
            values: 'principles',
            intro: 'yourself',
            introduce: 'yourself',
            introduction: 'yourself',
            bio: 'yourself',
            summary: 'yourself',
            overview: 'yourself',
            himself: 'yourself',
            hiring: 'hire',
            hired: 'hire',
            recruit: 'hire',
            employ: 'hire',
            availability: 'available',
            open: 'available',
            build: 'building',
            built: 'building',
            builds: 'building',
            making: 'building',
            current: 'currently',
            now: 'currently',
            today: 'currently',
            present: 'currently',
            deliver: 'delivery',
            delivering: 'delivery',
            shipping: 'delivery',
            ship: 'delivery',
            pikari: 'picari',
            picary: 'picari',
            piccari: 'picari',
            pecari: 'picari',
            picardy: 'picari',
            picaro: 'picari',
            hoppin: 'hopin',
            hopping: 'hopin',
            freshwork: 'freshworks',
            freshdesk: 'freshworks'
        }
        function toks(s) {
            s = String(s)
                .toLowerCase()
                .replace(/[\u2019']/g, '')
                .replace(/test\s+gorilla/g, 'testgorilla')
                .replace(/fresh\s+works/g, 'freshworks')
                .replace(/hop\s+in\b/g, 'hopin')
                .replace(/scale[\s-]+ups?/g, 'scaleup')
                .replace(/start[\s-]+ups?/g, 'startup')
                .replace(/stand[\s-]+out/g, 'standout')
                .replace(/type\s+script/g, 'typescript')
                .replace(/play\s+wright/g, 'playwright')
                .replace(/artificial\s+intelligence/g, 'ai')
                .replace(/machine\s+learning/g, 'ai')
                .replace(/a\.i\./g, 'ai')
                .replace(/working\s+on/g, 'building')
                .replace(/right\s+now/g, 'now')
            var raw = s.split(/[^a-z0-9+#]+/),
                out = [],
                seen = {}
            raw.forEach(function (w) {
                if (!w || STOP[w]) return
                w = SYN[w] || w
                if (STOP[w] || seen[w]) return
                seen[w] = 1
                out.push(w)
            })
            return out
        }
        function setData(cache) {
            DATA = []
            ;(Array.isArray(cache) ? cache : []).forEach(function (x) {
                if (!x || typeof x.q !== 'string' || typeof x.a !== 'string' || !clean(x.a)) return
                var m = META[x.q] || [guessLabel(x.q), 'you', '', 1]
                DATA.push({ q: x.q, l: m[0], g: m[1], k: m[2], c: m[3], a: x.a, s: x.sources || [] })
            })
            INDEX = DATA.map(function (d) {
                var qt = toks(d.q + ' ' + d.l),
                    w = {}
                qt.forEach(function (t) {
                    w[t] = 1
                })
                toks(d.k).forEach(function (t) {
                    if (!w[t]) w[t] = 0.7
                })
                return { w: w, qt: qt, norm: toks(d.q).join(' ') }
            })
            DF = {}
            INDEX.forEach(function (e) {
                Object.keys(e.w).forEach(function (t) {
                    DF[t] = (DF[t] || 0) + 1
                })
            })
            ORDER = []
            FIRST.forEach(function (q) {
                DATA.forEach(function (d, i) {
                    if (d.q === q) ORDER.push(i)
                })
            })
            DATA.forEach(function (d, i) {
                if (ORDER.indexOf(i) < 0) ORDER.push(i)
            })
        }
        function idf(t) {
            return Math.log(1 + DATA.length / (DF[t] || 0.5))
        }
        function rank(text) {
            var q = toks(text),
                norm = q.join(' '),
                qw = 0
            q.forEach(function (t) {
                qw += idf(t)
            })
            if (!INDEX.length) return []
            var out = INDEX.map(function (e, i) {
                if (!q.length) return { i: i, score: 0 }
                var hit = 0,
                    ew = 0
                q.forEach(function (t) {
                    if (e.w[t]) hit += idf(t) * e.w[t]
                })
                e.qt.forEach(function (t) {
                    ew += idf(t)
                })
                var cov = hit / qw,
                    prec = ew ? Math.min(1, hit / ew) : 0
                var sc = 0.7 * cov + 0.3 * prec
                if (norm && norm === e.norm) sc = 1
                return { i: i, score: sc - (DATA[i].c ? 0 : 0.02) }
            })
            out.sort(function (a, b) {
                return b.score - a.score || a.i - b.i
            })
            return out
        }
        var THRESHOLD = 0.5

        /* ---------- strand ---------- */
        var Strand = (function () {
            var cv = $('#strand'),
                ctx = cv.getContext('2d'),
                W = 0,
                H = 0,
                dpr = 1,
                N = 9,
                SEG = 140
            var P = {
                idle: { spread: 0.2, amp: 0.05, ripple: 0, braid: 0, speed: 0.22, pulse: 0, glow: 0.62 },
                listening: { spread: 0.045, amp: 0.02, ripple: 0.016, braid: 0, speed: 1.2, pulse: 0, glow: 0.95 },
                thinking: { spread: 0.012, amp: 0, ripple: 0, braid: 0.13, speed: 0.5, pulse: 0, glow: 0.62 },
                speaking: { spread: 0.15, amp: 0.085, ripple: 0, braid: 0, speed: 0.85, pulse: 1, glow: 0.85 }
            }
            var cur = {},
                tgt = P.idle,
                k
            for (k in P.idle) cur[k] = P.idle[k]
            var ph = 0,
                pp = 0,
                energy = 0,
                last = 0,
                raf = 0,
                running = false,
                active = !pane
            function size() {
                var r = { width: cv.parentNode.offsetWidth, height: cv.parentNode.offsetHeight }
                dpr = Math.min(window.devicePixelRatio || 1, 2)
                W = Math.max(1, r.width)
                H = Math.max(1, r.height)
                cv.width = Math.round(W * dpr)
                cv.height = Math.round(H * dpr)
                draw()
            }
            function draw() {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
                ctx.clearRect(0, 0, W, H)
                var cy = H * 0.5,
                    S = Math.min(H * 0.95, W * 0.52, 470),
                    tall = H > 200
                if (!tall) S = H * 1.7
                var g = ctx.createLinearGradient(0, 0, W, 0),
                    stops = 36,
                    s,
                    j
                for (s = 0; s <= stops; s++) {
                    var u = s / stops,
                        pv = 0
                    if (cur.pulse > 0.01) {
                        for (j = 0; j < 3; j++) {
                            var d = u - ((pp + j / 3) % 1)
                            d -= Math.round(d)
                            pv = Math.max(pv, Math.exp((-d * d) / (2 * 0.05 * 0.05)))
                        }
                        pv *= cur.pulse
                    }
                    var edge = Math.pow(Math.sin(Math.PI * u), 0.7)
                    var r = Math.round(232 + (255 - 232) * pv),
                        gg = Math.round(241 + (119 - 241) * pv),
                        b = Math.round(255 + (68 - 255) * pv)
                    g.addColorStop(
                        u,
                        'rgba(' + r + ',' + gg + ',' + b + ',' + (edge * (0.55 + 0.45 * pv)).toFixed(3) + ')'
                    )
                }
                ctx.strokeStyle = g
                ctx.lineJoin = 'round'
                ctx.lineCap = 'round'
                var amp = cur.amp * (1 + energy * 0.9),
                    rip = cur.ripple * (1 + energy * 2.2)
                for (var i = 0; i < N; i++) {
                    var o = (i - (N - 1) / 2) / ((N - 1) / 2),
                        a = Math.abs(o)
                    ctx.globalAlpha = Math.min(1, cur.glow * (0.3 + 0.7 * Math.pow(1 - a, 1.3)))
                    ctx.lineWidth = i === (N - 1) / 2 ? 1.25 : 1
                    ctx.beginPath()
                    for (s = 0; s <= SEG; s++) {
                        var x = s / SEG,
                            env = Math.pow(Math.sin(Math.PI * x), 0.85)
                        var y =
                            cur.spread * o * (0.62 + 0.38 * Math.sin(x * 5.2 + i * 0.9 + ph * 0.6)) +
                            amp *
                                (0.62 * Math.sin(x * 7.1 + ph * 1.9 + i * 0.42) +
                                    0.38 * Math.sin(x * 13.3 - ph * 1.3 + i * 0.77)) +
                            rip * Math.sin(x * 58 + ph * 7 + i * 1.3) * (0.6 + 0.4 * Math.sin(x * 9 - ph * 2)) +
                            cur.braid *
                                Math.sin(x * 11.5 + ph * 1.6 + (i * 6.2832) / N) *
                                (0.75 + 0.25 * Math.sin(x * 3.1 + ph))
                        var px = x * W,
                            py = cy + env * y * S
                        if (s) ctx.lineTo(px, py)
                        else ctx.moveTo(px, py)
                    }
                    ctx.stroke()
                }
                ctx.globalAlpha = 1
            }
            function frame(t) {
                raf = 0
                if (!running) return
                var dt = Math.min(0.05, (t - last) / 1000 || 0)
                last = t
                var e = 1 - Math.exp(-dt * 3.2),
                    k
                for (k in cur) cur[k] += (tgt[k] - cur[k]) * e
                ph += dt * cur.speed
                pp = (pp + dt * 0.16 * (0.4 + cur.pulse)) % 1
                energy *= Math.exp(-dt * 2.6)
                draw()
                raf = requestAnimationFrame(frame)
            }
            function start() {
                if (!active || reduce.matches || document.hidden) {
                    running = false
                    snap()
                    return
                }
                if (running) return
                running = true
                last = performance.now()
                if (!raf) raf = requestAnimationFrame(frame)
            }
            function snap() {
                var k
                for (k in cur) cur[k] = tgt[k]
                energy = 0
                draw()
            }
            function set(state) {
                tgt = P[state] || P.idle
                if (!running) snap()
            }
            function kick(v) {
                energy = Math.min(1, energy + (v || 0.5))
            }
            if (window.ResizeObserver) new window.ResizeObserver(size).observe(cv.parentNode)
            window.addEventListener('resize', size)
            document.addEventListener('visibilitychange', function () {
                if (document.hidden) {
                    running = false
                } else start()
            })
            if (reduce.addEventListener)
                reduce.addEventListener('change', function () {
                    running = false
                    start()
                })
            size()
            start()
            return {
                set: set,
                kick: kick,
                run: function (on) {
                    active = !!on
                    running = false
                    if (active) {
                        size()
                        start()
                    }
                }
            }
        })()

        /* ---------- state ---------- */
        var state = 'idle',
            runId = 0,
            asked = {}
        var handsFree = false,
            muted = false,
            rec = null,
            listening = false,
            spaceHeld = false,
            recErr = '',
            finalT = '',
            interimT = '',
            recAborted = false
        var LABEL = { idle: 'Ready', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' }
        function setState(s) {
            state = s
            body.setAttribute('data-state', s)
            statusText.textContent = s === 'idle' && !REC ? 'Ready \u00b7 type a question' : LABEL[s]
            Strand.set(s)
            ;[micBtn, mic2].forEach(function (b) {
                if (!b) return
                b.setAttribute('aria-pressed', s === 'listening' ? 'true' : 'false')
                b.setAttribute(
                    'aria-label',
                    s === 'listening'
                        ? 'Finish talking'
                        : s === 'speaking'
                          ? 'Interrupt and start talking'
                          : 'Start talking'
                )
            })
            stopBtn.disabled = s === 'idle'
        }
        function say(msg) {
            notice.textContent = msg || ''
        }

        /* ---------- transcript ---------- */
        function addTurn(cls, who) {
            var t = document.createElement('div')
            t.className = 'turn ' + cls
            var w = document.createElement('span')
            w.className = 'who mono'
            w.textContent = who
            t.appendChild(w)
            log.appendChild(t)
            return t
        }
        function scrollToTurn(el) {
            var top = el.offsetTop - 12
            try {
                log.scrollTo({ top: top, behavior: reduce.matches ? 'auto' : 'smooth' })
            } catch (e) {
                log.scrollTop = top
            }
        }
        function keepVisible(el) {
            var lr = log.getBoundingClientRect(),
                r = el.getBoundingClientRect()
            if (r.bottom > lr.bottom - 8) log.scrollTop += r.bottom - lr.bottom + 28
            else if (r.top < lr.top + 8) log.scrollTop -= lr.top - r.top + 28
        }
        function makeChip(i, text) {
            var b = document.createElement('button')
            b.type = 'button'
            b.className = 'chip'
            b.textContent = text || DATA[i].l
            b.addEventListener('click', function () {
                ask(DATA[i].l, { query: DATA[i].q })
            })
            return b
        }
        function setChips(list, cap) {
            chipList = list.slice()
            chipsEl.textContent = ''
            list.forEach(function (i) {
                chipsEl.appendChild(makeChip(i))
            })
            suggCap.textContent = cap
            chipsEl.scrollLeft = 0
            fitChips()
        }
        /* the pane limits the follow-ups' height (two rows): chips that would not fit are left out */
        function fitChips() {
            if (!pane) return
            var kids = chipsEl.children,
                i
            if (kids.length < chipList.length) {
                chipsEl.textContent = ''
                chipList.forEach(function (j) {
                    chipsEl.appendChild(makeChip(j))
                })
                kids = chipsEl.children
            }
            var room = parseFloat(window.getComputedStyle(chipsEl).maxHeight)
            if (!kids.length || !chipsEl.offsetWidth || !(room > 0)) return
            var top = kids[0].offsetTop
            for (i = kids.length - 1; i > 0; i--) {
                if (kids[i].offsetTop - top + kids[i].offsetHeight > room) chipsEl.removeChild(kids[i])
            }
        }
        function followUps(idx, lead) {
            var max = idx >= 0 ? 6 : 7
            var out = (lead || []).slice(),
                g = idx >= 0 ? DATA[idx].g : ''
            function ok(i) {
                return DATA[i].c && !asked[i] && i !== idx && out.indexOf(i) < 0
            }
            ORDER.forEach(function (i) {
                if (out.length < 4 && DATA[i].g === g && ok(i)) out.push(i)
            })
            ORDER.forEach(function (i) {
                if (out.length < max && ok(i)) out.push(i)
            })
            if (out.length < 6) {
                asked = {}
                ORDER.forEach(function (i) {
                    if (out.length < max && ok(i)) out.push(i)
                })
            }
            return out
        }

        /* ---------- speech out ---------- */
        var voices = [],
            keep = [],
            ttsDead = false,
            speakTimer = 0
        function loadVoices() {
            if (!synth) return
            var all = []
            try {
                all = synth.getVoices() || []
            } catch (e) {}
            var lang = (document.documentElement.lang || 'en').toLowerCase().slice(0, 2)
            var list = all.filter(function (v) {
                return (v.lang || '').toLowerCase().slice(0, 2) === lang
            })
            if (!list.length) list = all.slice()
            var prev = voiceSel.value
            voices = list
            voiceSel.textContent = ''
            var o = document.createElement('option')
            o.value = ''
            o.textContent = 'Browser default'
            voiceSel.appendChild(o)
            list.forEach(function (v, i) {
                var op = document.createElement('option')
                op.value = String(i)
                op.textContent = v.name + (v.lang ? ' (' + v.lang + ')' : '')
                op.setAttribute('data-name', v.name)
                voiceSel.appendChild(op)
            })
            if (prev !== '') {
                for (var i = 0; i < voiceSel.options.length; i++) {
                    if (voiceSel.options[i].value === prev) {
                        voiceSel.value = prev
                        break
                    }
                }
            }
        }
        function cancelSpeech() {
            clearTimeout(speakTimer)
            keep = []
            if (synth) {
                try {
                    synth.cancel()
                } catch (e) {}
            }
            var sp = log.querySelector('.turn.speaking')
            if (sp) {
                sp.classList.remove('speaking')
                ;[].forEach.call(sp.querySelectorAll('.s'), function (s) {
                    s.classList.remove('on', 'done')
                })
            }
        }
        function speak(items, turn, id, done) {
            if (!synth || muted || voff || ttsDead || !items.length) {
                done()
                return
            }
            setState('speaking')
            turn.classList.add('speaking')
            var i = 0
            function finish() {
                clearTimeout(speakTimer)
                turn.classList.remove('speaking')
                items.forEach(function (it) {
                    it.el.classList.remove('on', 'done')
                })
                done()
            }
            function next() {
                if (id !== runId) return
                if (i > 0) items[i - 1].el.classList.replace('on', 'done')
                if (i >= items.length || muted || voff) {
                    finish()
                    return
                }
                var it = items[i++],
                    u = new window.SpeechSynthesisUtterance(it.text),
                    settled = false,
                    started = false
                u.lang = document.documentElement.lang || 'en'
                var v = voices[parseInt(voiceSel.value, 10)]
                if (v) {
                    u.voice = v
                    u.lang = v.lang || u.lang
                }
                u.rate = parseFloat(rateIn.value) || 1
                function go() {
                    if (settled) return
                    settled = true
                    clearTimeout(speakTimer)
                    if (id === runId) next()
                }
                u.onstart = function () {
                    started = true
                    if (id === runId) Strand.kick(0.5)
                }
                u.onboundary = function () {
                    if (id === runId) Strand.kick(0.18)
                }
                u.onend = go
                u.onerror = function (e) {
                    if (id !== runId) return
                    if (
                        e &&
                        (e.error === 'not-allowed' ||
                            e.error === 'synthesis-unavailable' ||
                            e.error === 'audio-hardware')
                    ) {
                        ttsDead = e.error !== 'not-allowed'
                        say('This browser did not read the answer aloud, so it is shown as text.')
                        settled = true
                        finish()
                        return
                    }
                    go()
                }
                it.el.classList.add('on')
                keepVisible(it.el)
                keep = [u]
                try {
                    synth.speak(u)
                } catch (e) {
                    ttsDead = true
                    settled = true
                    finish()
                    return
                }
                // watchdog: some embedded viewers accept speak() but never play or report back
                var budget = Math.max(4000, (it.text.length * 110) / u.rate + 3000)
                clearTimeout(speakTimer)
                speakTimer = setTimeout(function () {
                    if (settled || id !== runId) return
                    if (!started) {
                        ttsDead = true
                        try {
                            synth.cancel()
                        } catch (e) {}
                        say('Speech output is not responding here, so answers are shown as text.')
                        settled = true
                        finish()
                        return
                    }
                    speakTimer = setTimeout(function () {
                        if (!settled && id === runId) {
                            try {
                                synth.cancel()
                            } catch (e) {}
                            go()
                        }
                    }, budget)
                }, 2500)
            }
            next()
        }

        /* ---------- conversation ---------- */
        function resetAll() {
            runId++
            cancelSpeech()
            if (rec) {
                var old = rec
                rec = null
                listening = false
                spaceHeld = false
                try {
                    old.abort()
                } catch (e) {}
            }
            var p = log.querySelector('.turn.pending')
            if (p) p.parentNode.removeChild(p)
            interimEl.textContent = ''
        }
        function afterAnswer(id, viaVoiceLoop) {
            if (id !== runId) return
            setState('idle')
            if (handsFree && REC && !recOff && !voff && viaVoiceLoop !== false)
                setTimeout(function () {
                    if (id === runId && state === 'idle' && handsFree) startListening()
                }, 350)
        }
        /* ---------- answers ----------
   The site's AI pipeline (js/naresh-ai.mjs, built from ai/src): prepared answer if
   one matches, topic guard, then résumé search + a model behind the proxy. */
        var enginePromise = null,
            preparedReady = null,
            MIN_THINK = 450,
            TIMEOUT = 30000
        function loadPrepared() {
            preparedReady = fetch('data/ai-cache.json')
                .then(function (r) {
                    return r.ok ? r.json() : []
                })
                .catch(function () {
                    return []
                })
                .then(function (list) {
                    setData(list)
                    if (DATA.length && !log.querySelector('.turn'))
                        setChips(pane ? followUps(-1).slice(0, 6) : followUps(-1), 'Try asking')
                })
            return preparedReady
        }
        function loadEngine() {
            if (enginePromise) return enginePromise
            var p = Promise.all([
                import('/js/naresh-ai.mjs'),
                import('/js/profile-render.js'),
                fetch('data/resume.json').then(function (r) {
                    if (!r.ok) throw new Error('RESUME_' + r.status)
                    return r.json()
                })
            ]).then(function (r) {
                var data = r[1].adaptResume(r[2])
                data.rawResume = r[2]
                return r[0].createAsk({ resumeData: data })
            })
            enginePromise = p
            p.catch(function () {
                if (enginePromise === p) enginePromise = null
            }) // a later question retries
            return p
        }
        function offline(query) {
            var r = rank(query)
            if (r.length && r[0].score >= THRESHOLD) {
                var d = DATA[r[0].i]
                return { kind: 'answer', text: d.a, sources: d.s, cached: true, model: null }
            }
            return { kind: 'fallback', error: 'OFFLINE', text: '', sources: [] }
        }
        function getAnswer(query) {
            var timer,
                late = new Promise(function (_, rej) {
                    timer = setTimeout(function () {
                        rej(new Error('TIMEOUT'))
                    }, TIMEOUT)
                })
            var run = loadEngine()
                .then(function (fn) {
                    return fn(query)
                })
                .then(function (res) {
                    if (!res || !res.kind) throw new Error('EMPTY')
                    return res
                })
            return Promise.race([run, late])
                .catch(function () {
                    return preparedReady.then(function () {
                        return offline(query)
                    })
                })
                .then(function (res) {
                    clearTimeout(timer)
                    return res
                })
        }
        var CALM = {
            DAILY_LIMIT: 'That\u2019s all the live AI answers for today from this browser. The count resets tomorrow.',
            RATE_LIMITED:
                'The AI has taken a lot of questions today and can\u2019t take a new one right now. Please try again later.',
            OTHER: 'I couldn\u2019t reach the AI just now, so I can\u2019t answer that one. Please check your connection or try again in a moment.'
        }
        function nearest(text) {
            var near = []
            rank(text).forEach(function (r) {
                if (near.length < 3 && r.score > 0 && DATA[r.i].c) near.push(r.i)
            })
            ORDER.forEach(function (i) {
                if (near.length < 3 && near.indexOf(i) < 0 && DATA[i].c) near.push(i)
            })
            return near
        }
        function present(res, text, qt, at, id) {
            var dots = at.querySelector('.dots')
            at.classList.remove('pending')
            if (dots) at.removeChild(dots)
            var bodyEl = document.createElement('div')
            bodyEl.className = 'body'
            at.appendChild(bodyEl)
            var md = res.text || '',
                near = null,
                idx = -1,
                via = '',
                cap = 'Follow-ups'
            if (res.kind === 'answer') {
                if (res.cached) {
                    DATA.forEach(function (d, j) {
                        if (d.a === res.text) {
                            asked[j] = 1
                            if (idx < 0) idx = j
                        }
                    })
                    via = 'AI answer \u00b7 prepared'
                } else via = 'AI answer \u00b7 live' + (res.model ? ' \u00b7 ' + res.model : '')
            } else if (res.kind === 'offtopic') {
                near = nearest(text)
                cap = 'Try asking'
            } else if (res.kind === 'fallback') {
                near = nearest(text)
                cap = 'Prepared questions'
                md = CALM[res.error] || CALM.OTHER
                if (near.length) md += '\nThe prepared questions still work. These are the closest:'
                at.classList.add('calm')
            } else cap = 'Try asking'
            if (!clean(md)) {
                md = CALM.OTHER
                via = ''
            }
            var items = renderAnswer(md, bodyEl)
            if (via) {
                var v = document.createElement('p')
                v.className = 'via mono'
                v.textContent = via
                at.appendChild(v)
            }
            var labels = res.kind === 'answer' ? srcLabels(res.sources) : []
            if (labels.length) {
                var ul = document.createElement('ul')
                ul.className = 'src'
                ul.setAttribute('aria-label', 'Sources')
                var c = document.createElement('li')
                c.className = 'cap'
                c.textContent = 'Sources'
                ul.appendChild(c)
                labels.forEach(function (l) {
                    var li = document.createElement('li')
                    li.textContent = l
                    li.title = l
                    ul.appendChild(li)
                })
                at.appendChild(ul)
            }
            if (near && near.length) {
                var nw = document.createElement('div')
                nw.className = 'near'
                near.forEach(function (i) {
                    nw.appendChild(makeChip(i))
                })
                at.appendChild(nw)
            }
            if (DATA.length) setChips(followUps(idx, near || []), cap)
            scrollToTurn(qt)
            speak(items, at, id, function () {
                afterAnswer(id)
            })
        }
        function ask(text, opt) {
            text = String(text == null ? '' : text)
                .replace(/\s+/g, ' ')
                .trim()
            if (!text) return false
            if (text.length > 240) text = text.slice(0, 240)
            opt = opt || {}
            resetAll()
            say('')
            var id = runId,
                t0 = Date.now()
            var intro = $('#intro')
            if (intro) intro.parentNode.removeChild(intro)
            if (pane) {
                root.classList.remove('start')
                root.classList.add('chat')
            }
            var qt = addTurn('q', 'You')
            var p = document.createElement('p')
            p.textContent = text
            qt.appendChild(p)
            var at = addTurn('a pending', 'R\u00e9sum\u00e9')
            var dots = document.createElement('span')
            dots.className = 'dots'
            dots.setAttribute('aria-hidden', 'true')
            dots.innerHTML = '<i></i><i></i><i></i>'
            at.appendChild(dots)
            scrollToTurn(qt)
            setState('thinking')
            getAnswer(opt.query || text).then(function (res) {
                if (id !== runId) return
                setTimeout(
                    function () {
                        if (id === runId) present(res, text, qt, at, id)
                    },
                    Math.max(0, MIN_THINK - (Date.now() - t0))
                )
            })
            return true
        }
        function stop() {
            var was = state
            resetAll()
            setState('idle')
            if (was !== 'idle') say('')
        }

        /* ---------- speech in ---------- */
        var ERR = {
            'not-allowed': 'The microphone is blocked here. Type your question or pick a suggestion.',
            'service-not-allowed': 'Voice input is not allowed here. Type your question or pick a suggestion.',
            'no-speech': 'I didn\u2019t catch anything. Tap the mic to try again, or type.',
            'audio-capture': 'No microphone was found. Type your question or pick a suggestion.',
            network: 'Speech recognition could not reach its service. Type your question instead.',
            'language-not-supported': 'Voice input does not support this language here. Type your question instead.'
        }
        function setHands(on) {
            handsFree = !!on
            handsBtn.setAttribute('aria-checked', handsFree ? 'true' : 'false')
        }
        function showInterim() {
            var t = (finalT + ' ' + interimT).replace(/\s+/g, ' ').trim()
            interimEl.textContent = ''
            var s = document.createElement('span')
            if (t) {
                s.textContent = '\u201c' + t + '\u201d'
            } else {
                s.className = 'ph'
                s.textContent = 'Listening\u2026'
            }
            interimEl.appendChild(s)
        }
        function startListening() {
            if (!REC || recOff || voff || listening) return
            resetAll()
            say('') // barge-in: stops speech and any pending answer
            var id = runId,
                r
            try {
                r = new REC()
            } catch (e) {
                say(ERR['service-not-allowed'])
                setState('idle')
                return
            }
            rec = r
            recErr = ''
            finalT = ''
            interimT = ''
            recAborted = false
            listening = true
            r.lang = 'en-US'
            r.interimResults = true
            r.continuous = false
            r.maxAlternatives = 1
            r.onresult = function (e) {
                if (rec !== r) return
                interimT = ''
                for (var i = e.resultIndex; i < e.results.length; i++) {
                    var res = e.results[i],
                        tr = res[0] ? res[0].transcript : ''
                    if (res.isFinal) finalT += ' ' + tr
                    else interimT += tr
                }
                Strand.kick(0.45)
                showInterim()
            }
            r.onerror = function (e) {
                if (rec === r) recErr = (e && e.error) || 'unknown'
            }
            r.onend = function () {
                if (rec !== r) return
                listening = false
                rec = null
                spaceHeld = false
                interimEl.textContent = ''
                if (recAborted || id !== runId) return
                var text = (finalT + ' ' + interimT).replace(/\s+/g, ' ').trim()
                if (text && recErr !== 'not-allowed' && recErr !== 'service-not-allowed') {
                    ask(text, { voice: true })
                    return
                }
                setState('idle')
                if (recErr && recErr !== 'aborted') {
                    say(ERR[recErr] || 'Voice input stopped unexpectedly. You can type your question instead.')
                    if (recErr !== 'no-speech') {
                        setHands(false)
                        if (
                            pane
                                ? window.matchMedia('(hover:hover)').matches && !root.classList.contains('sheet')
                                : window.matchMedia('(hover:hover) and (min-width:900px)').matches
                        )
                            input.focus()
                    }
                    if (
                        pane &&
                        (recErr === 'not-allowed' || recErr === 'service-not-allowed' || recErr === 'audio-capture')
                    ) {
                        recOff = true
                        root.classList.add('no-rec')
                        refreshCopy()
                    }
                } else if (handsFree) {
                    say('Hands-free is waiting. Tap the mic when you\u2019re ready.')
                }
            }
            setState('listening')
            showInterim()
            try {
                r.start()
            } catch (e) {
                listening = false
                rec = null
                interimEl.textContent = ''
                setState('idle')
                say(ERR['service-not-allowed'])
            }
        }
        function finishListening() {
            if (rec && listening) {
                try {
                    rec.stop()
                } catch (e) {}
            }
        }

        /* ---------- wiring ---------- */
        function refreshCopy() {
            if (!pane) return
            var plainChat = voff || !REC || recOff,
                tail = synth && !voff ? ' Answers are still read aloud.' : ''
            mt.textContent = plainChat ? 'Type or pick a question' : 'Or just type or pick a question'
            calmEl.textContent = !REC
                ? 'Voice input isn\u2019t available in this browser, so this is a plain chat.' + tail
                : recOff
                  ? 'The microphone is blocked here, so this is a plain chat.' + tail
                  : ''
        }
        function closeSettings() {
            vset.classList.remove('open')
            gearBtn.setAttribute('aria-expanded', 'false')
        }
        function micClick() {
            if (listening) finishListening()
            else startListening()
        }
        micBtn.addEventListener('click', micClick)
        if (mic2) mic2.addEventListener('click', micClick)
        handsBtn.addEventListener('click', function () {
            setHands(!handsFree)
            if (handsFree) {
                say('Hands-free is on. The mic reopens after each answer.')
                if (state === 'idle') startListening()
            } else say('')
        })
        muteBtn.addEventListener('click', function () {
            muted = !muted
            muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false')
            muteBtn.setAttribute('aria-label', muted ? 'Unmute spoken answers' : 'Mute spoken answers')
            if (muted && state === 'speaking') {
                var id = runId
                cancelSpeech()
                afterAnswer(id)
            }
        })
        if (voffBtn)
            voffBtn.addEventListener('click', function () {
                voff = !voff
                voffBtn.setAttribute('aria-checked', voff ? 'true' : 'false')
                root.classList.toggle('voff', voff)
                if (voff) {
                    setHands(false)
                    closeSettings()
                    if (state === 'speaking') {
                        var id = runId
                        cancelSpeech()
                        afterAnswer(id, false)
                    } else if (state === 'listening') stop()
                }
                refreshCopy()
                say(voff ? 'Voice is off: a plain chat, nothing is read aloud.' : '')
            })
        stopBtn.addEventListener('click', stop)
        gearBtn.addEventListener('click', function () {
            var o = vset.classList.toggle('open')
            gearBtn.setAttribute('aria-expanded', o ? 'true' : 'false')
        })
        rateIn.addEventListener('input', function () {
            rateOut.textContent = (parseFloat(rateIn.value) || 1).toFixed(1) + '\u00d7'
        })
        form.addEventListener('submit', function (e) {
            e.preventDefault()
            var v = input.value
            if (ask(v)) input.value = ''
        })
        document.addEventListener('keydown', function (e) {
            if (!isOpen()) return
            if (e.key === 'Escape') {
                if (!pane && state !== 'idle') {
                    e.preventDefault()
                    stop()
                }
                return
            } // the pane's host closes it on Escape
            if (e.code === 'Space' && REC && !recOff && !voff && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
                var t = e.target,
                    tag = t && t.tagName
                if (
                    tag === 'INPUT' ||
                    tag === 'TEXTAREA' ||
                    tag === 'SELECT' ||
                    tag === 'BUTTON' ||
                    tag === 'A' ||
                    (t && t.isContentEditable)
                )
                    return
                e.preventDefault()
                if (!listening) {
                    spaceHeld = true
                    startListening()
                }
            }
        })
        document.addEventListener('keyup', function (e) {
            if (e.code === 'Space' && spaceHeld) {
                spaceHeld = false
                finishListening()
            }
        })
        window.addEventListener('blur', function () {
            if (spaceHeld) {
                spaceHeld = false
                finishListening()
            }
        })
        window.addEventListener('pagehide', function () {
            try {
                if (synth) synth.cancel()
            } catch (e) {}
        })
        if (pane)
            window.addEventListener('resize', function () {
                if (isOpen()) requestAnimationFrame(fitChips)
            })

        if (synth) {
            loadVoices()
            if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices)
            else synth.onvoiceschanged = loadVoices
            try {
                synth.cancel()
            } catch (e) {}
        }
        if (!REC && !pane)
            $('#privacy').textContent = synth
                ? 'Voice input isn\u2019t available in this browser. Type your question or pick a suggestion; answers are still read aloud. Questions go to an AI service to be answered.'
                : 'Voice isn\u2019t available in this browser. Type your question or pick a suggestion. Questions go to an AI service to be answered.'
        setState('idle')
        refreshCopy()
        loadPrepared()
        loadEngine().catch(function () {})

        return {
            ask: function (t, query) {
                return ask(t, query ? { query: query } : undefined)
            },
            state: function () {
                return state
            },
            stop: stop,
            voiceOff: function () {
                return voff
            },
            ready: function () {
                return Promise.all([
                    preparedReady,
                    loadEngine().then(
                        function () {
                            return true
                        },
                        function () {
                            return false
                        }
                    )
                ]).then(function (r) {
                    return { prepared: DATA.length, engine: r[1] }
                })
            },
            /* pane host: show(true) when it opens, show(false) when it closes; escape() closes the voice settings if they are open */
            show: function (on) {
                if (!on) {
                    stop()
                    say('')
                    closeSettings()
                }
                Strand.run(on)
                if (on) fitChips()
            },
            escape: function () {
                if (vset.classList.contains('open')) {
                    closeSettings()
                    gearBtn.focus()
                    return true
                }
                return false
            },
            _rank: function (t) {
                return rank(t)
                    .slice(0, 3)
                    .map(function (r) {
                        return { q: DATA[r.i].q, score: +r.score.toFixed(3) }
                    })
            }
        }
    }
    window.NareshTalk = { create: create }
})()
