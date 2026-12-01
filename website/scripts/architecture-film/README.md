# Geek Mind architecture film

The five scene functions draw the artwork as SVG. `film.mjs` controls the lens, framing, typography, scene transitions, and closing shot. `score.mjs` synthesizes the original soundtrack. The website serves an SVG poster and an H.264/AAC export with separate WebVTT tracks.

To inspect a frame or render the 44-second film from the repository root, use Node.js, a C compiler, pkg-config, librsvg and Cairo development headers, and FFmpeg with libx264. The render uses Georgia and Liberation Mono when present.

```sh
node website/scripts/architecture-film/film.mjs --frame 12 > /tmp/geek-mind-frame.svg
bash website/scripts/architecture-film/render.sh /tmp/geek-mind-film
```

The renderer writes `geek-mind-architecture-flow.svg` and `geek-mind-architecture-flow.mp4`. Set `RENDER_JOBS` to choose the number of parallel rasterization workers. Copy the exports to `docs/assets/` to update the website. If you change the chapter timing, update the player chapter list and both WebVTT tracks.
