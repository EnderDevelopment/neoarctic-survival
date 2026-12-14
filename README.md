# NeoArctic Survival — Cold Planet Survival Add-on

NeoArctic Survival is a Minecraft Bedrock Edition behavior pack add-on that transforms vanilla survival into a fight against a frozen world: a body warmth system drains your heat in snowy and icy terrain, nearby heat sources such as campfires, torches, furnaces and lava warm you back up, and cooking becomes essential because hot meals restore warmth while raw food chills you. It is a pure scripting add-on built on the official `@minecraft/server` API, so it works with vanilla resources on any Bedrock platform.

## Features

- Warmth meter displayed in the action bar (0–100%).
- Warmth drops while you stand in cold environments (snow, snow layers, ice, packed ice, blue ice, frosted ice, powder snow).
- Standing near heat sources (campfires, soul campfires, fire, soul fire, lava, torches, soul torches, redstone torches, furnaces, blast furnaces, smokers) warms you up quickly.
- On temperate (non-cold, non-heat) ground your warmth slowly recovers on its own.
- At 0% warmth you take freezing damage every few seconds, with a warning message and particle feedback.
- Eating cooked food or stews restores a large amount of warmth (+25%).
- Eating raw food lowers your warmth (−10%) — cook it first!
- Only runs in survival and adventure mode; creative players are unaffected.
- Player warmth state is cleaned up automatically when a player leaves the world.

## Install

1. Package the behavior pack folder (`ColdPlanetSurvival_BP`) as a `.mcaddon` file, or download the packaged release if one is provided.
2. Open the `.mcaddon` file on your device — double-click on Windows, or open it with Minecraft on mobile and console.
3. Minecraft will import the behavior pack automatically.
4. Create a new world (the pack can be enabled by default) or open an existing world and enable the pack under World Settings → Behavior Packs.
5. Enable the pack in the world and start playing in survival or adventure mode.

## Use

1. Join the world in survival or adventure mode. Your warmth starts at 100%.
2. Watch the action bar: it always shows your current warmth percentage and a hint about your situation (warming up, safe by the fire, the cold bites, or freezing).
3. Avoid lingering in snowy or icy areas. If you must cross them, place torches or campfires along the way or carry a furnace.
4. When your warmth gets low, stand within a few blocks of any heat source (campfire, torch, fire, lava, furnace, etc.) until it recovers.
5. Keep your hunger up with cooked meals — steak, cooked chicken, baked potatoes, stews and similar hot foods grant +25% warmth.
6. Do not eat raw meat, raw fish or raw potatoes: each one costs you −10% warmth. Cook everything in a furnace, smoker or campfire first.
7. If your warmth reaches 0%, you take freezing damage every 4 seconds until you reach a heat source.

## Notes

- The add-on contains only behavior logic (scripts); no custom textures or sounds are included and vanilla resources are used.
- Set your body's limits and rates via the tuning constants at the top of `scripts/main.js` (tick interval, warm-up and cool rates, damage amount, food effects, heat search radius).
- Requires Minecraft Bedrock Edition with script API support (min engine version 1.26.40, `@minecraft/server` 2.9.0).

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/c8802cae-3e1a-4a64-ae89-4561202d05a7?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=c8802cae-3e1a-4a64-ae89-4561202d05a7
