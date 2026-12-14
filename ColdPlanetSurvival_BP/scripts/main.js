import { world, system } from "@minecraft/server";

// ---- Tuning constants -------------------------------------------------
const TICK_INTERVAL = 40;        // run the warmth loop every 2 seconds
const WARMTH_MAX = 100;
const WARMUP_RATE = 12;          // warmth gained per tick near a heat source
const COOL_RATE = 4;             // warmth lost per tick in a cold area
const FREEZE_DAMAGE = 2;         // damage per interval at zero warmth
const FREEZE_INTERVAL = 80;      // take freezing damage every 4 seconds
const COOKED_WARMTH = 25;        // warmth restored by a hot cooked meal
const RAW_CHILL = 10;            // warmth lost from eating raw food
const HEAT_RADIUS = 4;           // blocks to search around the player

// Blocks that warm the player up.
const HEAT_BLOCKS = [
  "minecraft:campfire",
  "minecraft:soul_campfire",
  "minecraft:fire",
  "minecraft:soul_fire",
  "minecraft:lava",
  "minecraft:torch",
  "minecraft:wall_torch",
  "minecraft:soul_torch",
  "minecraft:soul_wall_torch",
  "minecraft:redstone_torch",
  "minecraft:blast_furnace",
  "minecraft:furnace",
  "minecraft:smoker"
];

// Blocks that mark a cold environment.
const COLD_BLOCKS = [
  "minecraft:snow",
  "minecraft:snow_layer",
  "minecraft:ice",
  "minecraft:packed_ice",
  "minecraft:blue_ice",
  "minecraft:frosted_ice",
  "minecraft:powder_snow",
  "minecraft:ice_bomb"
];

// Cooked (safe, warming) foods versus their raw counterparts.
const COOKED_FOODS = [
  "minecraft:cooked_beef",
  "minecraft:cooked_porkchop",
  "minecraft:cooked_chicken",
  "minecraft:cooked_mutton",
  "minecraft:cooked_rabbit",
  "minecraft:cooked_cod",
  "minecraft:cooked_salmon",
  "minecraft:baked_potato",
  "minecraft:bread",
  "minecraft:rabbit_stew",
  "minecraft:beetroot_soup",
  "minecraft:mushroom_stew",
  "minecraft:suspicious_stew"
];

const RAW_FOODS = [
  "minecraft:beef",
  "minecraft:porkchop",
  "minecraft:chicken",
  "minecraft:mutton",
  "minecraft:rabbit",
  "minecraft:cod",
  "minecraft:salmon",
  "minecraft:potato",
  "minecraft:rotten_flesh"
];

// ---- State -------------------------------------------------------------
const warmth = new Map();       // playerId -> number
const lastFreeze = new Map();   // playerId -> tick of last freezing damage

function getWarmth(player) {
  if (!warmth.has(player.id)) warmth.set(player.id, WARMTH_MAX);
  return warmth.get(player.id);
}

function setWarmth(player, value) {
  const v = Math.max(0, Math.min(WARMTH_MAX, value));
  warmth.set(player.id, v);
  return v;
}

// ---- World scanning ----------------------------------------------------
function blockAt(dimension, x, y, z) {
  try {
    const b = dimension.getBlock({ x, y, z });
    return b && !b.isAir ? b.typeId : null;
  } catch {
    return null;
  }
}

function isNearHeat(player) {
  const loc = player.location;
  const dim = player.dimension;
  for (let dx = -HEAT_RADIUS; dx <= HEAT_RADIUS; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -HEAT_RADIUS; dz <= HEAT_RADIUS; dz++) {
        const id = blockAt(dim, loc.x + dx, loc.y + dy, loc.z + dz);
        if (id && HEAT_BLOCKS.includes(id)) return true;
      }
    }
  }
  return false;
}

function isInCold(player) {
  const loc = player.location;
  const dim = player.dimension;
  // Check the ground and the space right around the player.
  const checks = [
    [0, -1, 0], [0, 0, 0], [0, 1, 0],
    [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1]
  ];
  for (const [dx, dy, dz] of checks) {
    const id = blockAt(dim, loc.x + dx, loc.y + dy, loc.z + dz);
    if (id && COLD_BLOCKS.includes(id)) return true;
  }
  return false;
}

// ---- Warmth loop --------------------------------------------------------
function warmthTick() {
  for (const player of world.getPlayers()) {
    if (player.getGameMode() !== "survival" && player.getGameMode() !== "adventure") continue;

    let w = getWarmth(player);
    const cold = isInCold(player);
    const heat = isNearHeat(player);

    if (heat) {
      w = setWarmth(player, w + WARMUP_RATE);
      if (cold) {
        player.onScreenDisplay.setActionBar("§bWarmth: " + w + "%  §a(safe by the fire)");
      } else {
        player.onScreenDisplay.setActionBar("§bWarmth: " + w + "%  §a(warming up)");
      }
    } else if (cold) {
      w = setWarmth(player, w - COOL_RATE);
      player.onScreenDisplay.setActionBar("§bWarmth: " + w + "%  §7(the cold bites — find shelter or a fire)");
    } else {
      // Temperate ground: warmth slowly recovers on its own.
      w = setWarmth(player, w + 1);
      player.onScreenDisplay.setActionBar("§bWarmth: " + w + "%");
    }

    // Freezing damage at zero warmth.
    if (w <= 0) {
      const now = system.currentTick;
      const last = lastFreeze.get(player.id) ?? -FREEZE_INTERVAL;
      if (now - last >= FREEZE_INTERVAL) {
        lastFreeze.set(player.id, now);
        player.applyDamage(FREEZE_DAMAGE, { cause: "freezing" });
        player.dimension.spawnParticle("minecraft:balloon_gas_particle", player.location);
        player.onScreenDisplay.setActionBar("§1You are freezing! Get to a heat source!");
      }
    }
  }
}

system.runInterval(warmthTick, TICK_INTERVAL);

// ---- Cooking focus -------------------------------------------------------
world.afterEvents.itemCompleteUse.subscribe((event) => {
  const player = event.source;
  const food = event.itemStack.typeId;
  let w = getWarmth(player);

  if (COOKED_FOODS.includes(food)) {
    w = setWarmth(player, w + COOKED_WARMTH);
    player.sendMessage("§6A hot meal warms you from within. §bWarmth: " + w + "%");
  } else if (RAW_FOODS.includes(food)) {
    w = setWarmth(player, w - RAW_CHILL);
    player.sendMessage("§7That raw food left you feeling cold. §bWarmth: " + w + "% §7(cook it next time!)");
  }
});

// Reset state for players who leave.
world.beforeEvents.playerLeave.subscribe((event) => {
  warmth.delete(event.playerId);
  lastFreeze.delete(event.playerId);
});
