import assert from "node:assert/strict";
import test from "node:test";

import { loadScript } from "./harness.mjs";

function loadPool(globals = {}) {
  return loadScript("js/core/object_pool.js", globals);
}

test("ObjectPool on tahsis yapar ve acquire sirasinda geri donusturur", () => {
  const w = loadPool();
  let created = 0;
  const pool = new w.ObjectPool({
    factory: () => ({ id: ++created }),
    initialSize: 4,
    maxSize: 10,
  });
  assert.equal(pool.getStats().free, 4);
  const a = pool.acquire();
  const b = pool.acquire();
  assert.equal(pool.getStats().active, 2);
  assert.equal(pool.getStats().recycles, 2);
  pool.release(a);
  const c = pool.acquire();
  assert.equal(c, a, "release edilen nesne yeniden kullanilmali");
  assert.equal(b.__poolActive, true);
  assert.equal(pool.getStats().active, 2);
});

test("ObjectPool tavan asilinca yeni nesne uretmez", () => {
  const w = loadPool();
  let created = 0;
  const pool = new w.ObjectPool({
    factory: () => ({ id: ++created }),
    initialSize: 0,
    maxSize: 3,
  });
  const items = [pool.acquire(), pool.acquire(), pool.acquire(), pool.acquire()];
  assert.equal(created, 3, "maxSize uzerinde factory cagrilmamali");
  assert.equal(pool.getStats().active, 3);
  assert.equal(new Set(items.map((i) => i.id)).size, 3);
});

test("ObjectPool releaseAll tum aktifleri serbest listeye alir", () => {
  const w = loadPool();
  const pool = new w.ObjectPool({ factory: () => ({}), initialSize: 0, maxSize: 5 });
  for (let i = 0; i < 5; i++) pool.acquire();
  assert.equal(pool.getStats().active, 5);
  pool.releaseAll();
  assert.equal(pool.getStats().active, 0);
  assert.equal(pool.getStats().free, 5);
});

test("release edilmeyen nesne iki kez havuza girmez", () => {
  const w = loadPool();
  const pool = new w.ObjectPool({ factory: () => ({}), initialSize: 1, maxSize: 5 });
  const a = pool.acquire();
  pool.release(a);
  pool.release(a);
  assert.equal(pool.getStats().free, 1);
});

test("PixiSpritePool canli sprite calmaz, tavani yumusak buyutur", () => {
  const PIXI = {
    Sprite: class {
      constructor(texture) {
        this.texture = texture;
        this.anchor = { set() {} };
        this.scale = { set() {} };
        this.parent = null;
        this.visible = true;
        this.renderable = true;
        this.destroyed = false;
      }
      destroy() {
        this.destroyed = true;
      }
    },
    Texture: { WHITE: "white" },
    Container: class {
      constructor() {
        this.children = [];
      }
      addChild(c) {
        c.parent = this;
        this.children.push(c);
      }
      removeChild(c) {
        c.parent = null;
        this.children = this.children.filter((x) => x !== c);
      }
    },
  };
  const w = loadPool({ PIXI });
  const parent = new PIXI.Container();
  const pool = new w.PixiSpritePool(parent, { initialSize: 2, maxSize: 3 });

  const a = pool.acquire("tex-a", 0, 0);
  const b = pool.acquire("tex-b", 0, 0);
  const c = pool.acquire("tex-c", 0, 0);
  const d = pool.acquire("tex-d", 0, 0);

  assert.equal(pool.activeSet.size, 4);
  assert.equal(new Set([a, b, c, d]).size, 4, "canli sprite baska bir tahsise verilmemeli");
  assert.ok([a, b, c, d].every((s) => s.__poolActive === true));

  pool.release(a);
  assert.equal(pool.freeList.length, 1);
  const e = pool.acquire("tex-e", 0, 0);
  assert.equal(e, a, "birakilan sprite yeniden kullanilmali");

  pool.releaseAll();
  assert.equal(pool.activeSet.size, 0);
  assert.ok(pool.freeList.length <= pool.maxSize, "serbest liste maxSize'i asmamali");
  assert.ok(parent.children.length <= pool.maxSize, "fazla sprite sahnede birakilmamali");
});

