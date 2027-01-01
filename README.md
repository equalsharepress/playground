# Equal Share Playground

A collection of games, interactive experiences, and creative experiments from Equal Share Press. Playground is a home for projects beyond our mathematical and scientific computing explorations.

## Projects

| Project | Description |
| --- | --- |
| [Fox & Fern: Adventures at High Lake](https://equalsharepress.github.io/playground/fox-and-fern/) | A cozy woodland adventure: explore seasonal trails, discover hidden objects, gather ingredients, cook plant-based recipes, and create a haven for wildlife. |
| [Daily Meow](https://equalsharepress.github.io/playground/daily-meow/) | A collection of short daily word and logic games inspired by *Winston & Marigold*. |
| [Stillwater](https://equalsharepress.github.io/playground/stillwater/) | A quiet nighttime pond. Touch the surface, move floating leaves, and let the ripples fade. |

## Development

Each project lives in its own directory with its own HTML, JavaScript, styles, and assets. The games are designed to run directly in a modern web browser, including on phones.

To preview locally, clone this repository and run a static server from its root:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/fox-and-fern/` `http://localhost:8000/daily-meow/`, or `http://localhost:8000/stillwater/`.

## Hosting and saved progress

The projects are intended to be served through GitHub Pages from the root of the `main` branch. Browser-local game data stays on the same origin as the original experimental editions at `equalsharepress.github.io`; existing storage keys have been preserved. Progress is browser- and device-specific.

The original experimental directories in [special-functions](https://github.com/equalsharepress/special-functions/tree/main/experimental) remain intact during the migration.
