const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./rapier-vgXy_KSO.js","./MiniMap-CYVcDwSi.js","./preload-helper-PPVm8Dsz.js","./three.core-RE2ucuTm.js"])))=>i.map(i=>d[i]);
import { _ as g } from "./preload-helper-PPVm8Dsz.js";
import { D as w, R as m, Q as f, S as x, T as u, a as b, b as y, Y as M, I as T, A as v, N as k, c as F, V as P, M as R, d as S, e as C, O as K, f as E, g as I, h as V, i as L, W, j as A, k as j, L as _, F as N, l as U, m as G, n as q, E as D, o as O, p as B, P as Y, q as z, r as Q, Z, s as H, C as J, t as X, K as $, u as ee, v as se, w as te, x as ie, y as ae, z as re, B as ne, __tla as __tla_0 } from "./MiniMap-CYVcDwSi.js";
import { S as le, a as n, N as s, R as i, L as t, C as l } from "./three.core-RE2ucuTm.js";
import { __tla as __tla_1 } from "./Game-Vp6mYrmK.js";
let a;
let __tla = Promise.all([
  (() => {
    try {
      return __tla_0;
    } catch {
    }
  })(),
  (() => {
    try {
      return __tla_1;
    } catch {
    }
  })()
]).then(async () => {
  a = class {
    static getInstance() {
      return a.instance;
    }
    constructor() {
      if (a.instance) return a.instance;
      a.instance = this, this.init().catch((r) => {
        console.error(r), typeof window.__worldFail == "function" && window.__worldFail();
      });
    }
    async init() {
      this.domElement = document.querySelector(".game"), this.canvasElement = this.domElement.querySelector(".js-canvas"), document.documentElement.classList.add("is-started"), this.scene = new le(), this.debug = new w(), await this.debug.load(), this.resourcesLoader = new m(), this.quality = new f(), this.server = new x(), this.ticker = new u(), this.time = new b(), this.dayCycles = new y(), this.yearCycles = new M(), this.inputs = new T([], [
        "intro"
      ]), this.audio = new v(), this.notifications = new k(), this.rayCursor = new F(), this.viewport = new P(this.domElement), this.modals = new R(), this.menu = new S(), this.rendering = new C(), await this.rendering.setRenderer(), this.resources = await this.resourcesLoader.load([
        [
          "respawnsReferencesModel",
          "respawns/respawnsReferences-compressed.glb",
          "gltf"
        ],
        [
          "behindTheSceneStarsTexture",
          "behindTheScene/stars.ktx",
          "textureKtx",
          (e) => {
            e.colorSpace = n, e.minFilter = s, e.magFilter = s, e.generateMipmaps = false, e.wrapS = i, e.wrapT = i;
          }
        ],
        [
          "soundTexture",
          "intro/sound.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = t, e.magFilter = t, e.generateMipmaps = false, e.repeat.x = 0.5;
          }
        ],
        [
          "paletteTexture",
          "palette.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false, e.colorSpace = n;
          }
        ]
      ]), this.options = new K(), this.respawns = new E("landing"), this.view = new I(), this.rendering.setPostprocessing(), this.rendering.start(), this.reveal = new V(), this.noises = new L(), this.weather = new W(), this.wind = new A(), this.tracks = new j(), this.lighting = new _(), this.fog = new N(), this.water = new U(), this.materials = new G(), this.objects = new q(), this.explosions = new D(), this.world = new O();
      const r = g(() => import("./rapier-vgXy_KSO.js").then(async (m2) => {
        await m2.__tla;
        return m2;
      }), __vite__mapDeps([0,1,2,3]), import.meta.url), o = this.resourcesLoader.load([
        [
          "foliageTexture",
          "foliage/foliageSDF.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false;
          }
        ],
        [
          "bushesReferences",
          "bushes/bushesReferences-compressed.glb",
          "gltf"
        ],
        [
          "vehicle",
          "vehicle/default-compressed.glb",
          "gltf"
        ],
        [
          "playgroundVisual",
          "playground/playgroundVisual-compressed.glb",
          "gltf"
        ],
        [
          "playgroundPhysical",
          "playground/playgroundPhysical-compressed.glb",
          "gltf"
        ],
        [
          "flowersReferencesModel",
          "flowers/flowersReferences-compressed.glb",
          "gltf"
        ],
        [
          "bricksModel",
          "bricks/bricks-compressed.glb",
          "gltf"
        ],
        [
          "fencesModel",
          "fences/fences-compressed.glb",
          "gltf"
        ],
        [
          "benchesModel",
          "benches/benches-compressed.glb",
          "gltf"
        ],
        [
          "explosiveCratesModel",
          "explosiveCrates/explosiveCrates-compressed.glb",
          "gltf"
        ],
        [
          "lanternsModel",
          "lanterns/lanterns-compressed.glb",
          "gltf"
        ],
        [
          "terrainTexture",
          "terrain/terrain.ktx",
          "textureKtx",
          (e) => {
            e.flipY = false;
          }
        ],
        [
          "terrainModel",
          "terrain/terrain-compressed.glb",
          "gltf"
        ],
        [
          "floorSlabsTexture",
          "floor/slabs.ktx",
          "textureKtx",
          (e) => {
            e.wrapS = i, e.wrapT = i, e.minFilter = t, e.magFilter = t, e.generateMipmaps = false;
          }
        ],
        [
          "birchTreesVisualModel",
          "birchTrees/birchTreesVisual-compressed.glb",
          "gltf"
        ],
        [
          "birchTreesReferencesModel",
          "birchTrees/birchTreesReferences-compressed.glb",
          "gltf"
        ],
        [
          "oakTreesVisualModel",
          "oakTrees/oakTreesVisual-compressed.glb",
          "gltf"
        ],
        [
          "oakTreesReferencesModel",
          "oakTrees/oakTreesReferences.glb",
          "gltf"
        ],
        [
          "cherryTreesVisualModel",
          "cherryTrees/cherryTreesVisual-compressed.glb",
          "gltf"
        ],
        [
          "cherryTreesReferencesModel",
          "cherryTrees/cherryTreesReferences-compressed.glb",
          "gltf"
        ],
        [
          "sceneryModel",
          "scenery/scenery-compressed.glb",
          "gltf"
        ],
        [
          "areasModel",
          "areas/areas-compressed.glb",
          "gltf"
        ],
        [
          "poleLightsModel",
          "poleLights/poleLights-compressed.glb",
          "gltf"
        ],
        [
          "whisperFlameTexture",
          "whispers/whisperFlame.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = t, e.magFilter = t, e.generateMipmaps = false;
          }
        ],
        [
          "satanStarTexture",
          "areas/satanStar.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = t, e.magFilter = t, e.generateMipmaps = false;
          }
        ],
        [
          "tornadoPathReferencesModel",
          "tornado/tornadoPathReferences-compressed.glb",
          "gltf"
        ],
        [
          "overlayPatternTexture",
          "overlay/overlayPattern.ktx",
          "textureKtx",
          (e) => {
            e.wrapS = i, e.wrapT = i, e.magFilter = s, e.minFilter = s, e.generateMipmaps = false;
          }
        ],
        [
          "interactivePointsKeyIconCrossTexture",
          "interactivePoints/interactivePointsKeyIconCross.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false;
          }
        ],
        [
          "interactivePointsKeyIconEnterTexture",
          "interactivePoints/interactivePointsKeyIconEnter.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false;
          }
        ],
        [
          "interactivePointsKeyIconATexture",
          "interactivePoints/interactivePointsKeyIconA.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false;
          }
        ],
        [
          "jukeboxMusicNotes",
          "jukebox/jukeboxMusicNotes.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = t, e.magFilter = t, e.generateMipmaps = false;
          }
        ],
        [
          "achievementsGlyphsTexture",
          "achievements/glyphs.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = t, e.magFilter = t, e.generateMipmaps = false, e.wrapS = i;
          }
        ],
        [
          "timeMachineScreenFolioTexture",
          "timeMachine/timeMachineScreenFolio.ktx",
          "textureKtx",
          (e) => {
            e.minFilter = s, e.magFilter = s, e.generateMipmaps = false, e.wrapS = l, e.wrapT = l, e.colorSpace = n;
          }
        ]
      ], (e, c) => {
        const p = 1 - e / c;
        this.world.intro.updateProgress(p);
      }), [d, h] = await Promise.all([
        o,
        r
      ]);
      this.RAPIER = h, this.resources = {
        ...d,
        ...this.resources
      }, this.terrain = new B(), this.physics = new Y(), this.wireframe = new z(), this.physicalVehicle = new Q(), this.zones = new Z(), this.player = new H(), this.closingManager = new J(), this.interactivePoints = new X(), this.konamiCode = new $(), this.achievements = new ee(), this.tornado = new se(), this.map = new te(), this.miniMap = new ie(), this.world.step(1), this.overlay = new ae(), this.quality.level === 0 && this.rendering.renderer.backend.isWebGPUBackend && re.render(), await this.world.intro.loadingComplete, this.reveal.updateStep(0), this.debug.active && this.achievements.setProgress("debug", 1);
    }
    reset() {
      this.inputs.interactiveButtons.clearItems(), this.player.respawn(null, () => {
        this.objects.resetAll(), this.world.explosiveCrates && this.world.explosiveCrates.reset(), this.world.areas.bowling && this.world.areas.bowling.restart(), this.world.areas.cookie && (this.world.areas.cookie.cookies.instancedGroup.needsUpdate = true), this.world.areas.toilet && (this.world.areas.toilet.cabin.down = false), this.world.areas.social && (this.world.areas.social.statue.down = false, this.world.areas.social.fans.instancedGroup.needsUpdate = true), this.world.benches && (this.world.benches.instancedGroup.needsUpdate = true), this.world.fences && (this.world.fences.instancedGroup.needsUpdate = true), this.world.bricks && (this.world.bricks.instancedGroup.needsUpdate = true), this.world.lanterns && (this.world.lanterns.instancedGroup.needsUpdate = true), ne.delayedCall(2, () => {
          this.achievements.setProgress("reset", 1);
        });
      });
    }
  };
});
export {
  a as Game,
  __tla
};
