# Dragon Warrior Script (DWS)

DWS is the embedded, object-oriented gameplay scripting language for Dragon Warrior Studio. Its syntax borrows familiar conventions from Java, JavaScript and Lua, but it is a separate language interpreted by the engine. DWS source is not JavaScript and is never passed to eval, Function, or the browser JavaScript runtime.

## Current language features

- Variables: let, var, const (all currently use the same mutable binding semantics).
- Primitive values: numbers, strings, booleans and null.
- Arrays and object literals.
- Functions, arguments and return values.
- Classes, constructors (init), instance fields, methods and single inheritance (extends).
- this, new, property/index access and method calls.
- if / else, while, C-style for, break and continue.
- Arithmetic, comparison, logical, compound-assignment, increment/decrement and ternary operators.
- print() / log() and a bounded Math helper library.
- Engine lifecycle component: onStart() and onUpdate(delta).

## Example

~~~dws
class Hero {
  init(name, health) {
    this.name = name;
    this.health = health;
    this.position = new Vector2(80, 96);
  }

  takeDamage(amount) {
    this.health -= amount;
    print(this.name + " health: " + this.health);
  }
}

function onStart() {
  let player = new Hero("Knight", 120);
  player.takeDamage(15);
  Engine.spawn(player.name, player.position.x, player.position.y);
}

function onUpdate(delta) {
  // Called by the script component for each game update.
}
~~~

## Engine API

| API | Purpose |
|---|---|
| print(value...), log(value...) | Write to the script console |
| Math.abs/floor/ceil/round/min/max/sqrt/clamp | Bounded numeric helpers |
| new Vector2(x, y) | Create a 2D vector with add() and scale() |
| Engine.time, Engine.delta | Current script time and frame delta |
| Engine.log(value...) | Engine script log |
| Engine.spawn(name, x, y) | Create a scripted object through the Studio scene bridge |
| Engine.find(id) | Find an exposed scene object by ID |

The editor currently supplies a scene bridge for spawning and looking up scene objects, plus entity-level script attachment. Additional game APIs (combat, inventory, quests, AI, networking and save data) should be added as explicit, documented host bindings rather than granting scripts unrestricted access.

## Script lifecycle

A DWEngine.ScriptComponent stores a script instance and runs its top-level declarations once. start() calls onStart() when present. update(delta) updates Engine.delta and invokes onUpdate(delta) when present. stop() disables updates; reset() clears the interpreter state.

The Script IDE currently has Run, Tick Update and Reset Runtime controls for testing scripts. The editor Tick Update button manually advances one script frame; continuous attachment to the live game loop is a subsequent runtime integration step.

## Sandbox and limits

- No window, document, DOM, filesystem, network, module loader, timers, workers, eval, or arbitrary JavaScript globals.
- Object properties are exposed only when they are own data fields or explicitly bound engine functions. Prototype traversal is not exposed.
- Execution is limited by an instruction budget (default 100,000 interpreter steps) and a call-depth ceiling (128).
- The parser/interpreter is a first-party implementation; DWS scripts are data and are not compiled into JavaScript.
- This is an initial language implementation. Static typing, interfaces, generics, modules, exceptions, coroutines, async/await, serialization attributes and debugger breakpoints are not implemented yet.

## Files

- engine/script-runtime.js — lexer, parser, interpreter, sandbox and lifecycle component.
- editor/script-ide.js — script authoring workspace, local script storage, console and controls.
- tests/script-runtime.test.cjs — language and sandbox regression tests.
