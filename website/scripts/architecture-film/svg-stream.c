#define _POSIX_C_SOURCE 200809L

#include <cairo.h>
#include <librsvg/rsvg.h>
#include <stdio.h>
#include <stdlib.h>

/* Rasterize each single-line SVG onto an opaque little-endian Cairo surface. */
int main(int argc, char **argv) {
    if (argc != 3) {
        fprintf(stderr, "Usage: svg-stream WIDTH HEIGHT\n");
        return 2;
    }
    int width = atoi(argv[1]);
    int height = atoi(argv[2]);
    if (width <= 0 || height <= 0 || width > 4096 || height > 4096) {
        fprintf(stderr, "Invalid frame size\n");
        return 2;
    }

    cairo_surface_t *surface = cairo_image_surface_create(CAIRO_FORMAT_RGB24, width, height);
    cairo_t *context = cairo_create(surface);
    if (cairo_status(context) != CAIRO_STATUS_SUCCESS) {
        fprintf(stderr, "Could not create Cairo frame: %s\n", cairo_status_to_string(cairo_status(context)));
        cairo_destroy(context);
        cairo_surface_destroy(surface);
        return 1;
    }

    const RsvgRectangle area = {0, 0, width, height};
    const size_t bytes = (size_t)cairo_image_surface_get_stride(surface) * height;
    char *line = NULL;
    size_t capacity = 0;
    ssize_t length;
    unsigned int frame = 0;
    int status = 0;
    while ((length = getline(&line, &capacity, stdin)) >= 0) {
        GError *error = NULL;
        RsvgHandle *handle = rsvg_handle_new_from_data((const guint8 *)line, (gsize)length, &error);
        if (handle == NULL || !rsvg_handle_render_document(handle, context, &area, &error)) {
            fprintf(stderr, "SVG frame %u: %s\n", frame, error ? error->message : "render failed");
            g_clear_error(&error);
            if (handle != NULL) g_object_unref(handle);
            status = 1;
            break;
        }
        g_object_unref(handle);
        cairo_surface_flush(surface);
        if (fwrite(cairo_image_surface_get_data(surface), 1, bytes, stdout) != bytes) {
            fprintf(stderr, "Could not write RGB frame %u\n", frame);
            status = 1;
            break;
        }
        frame++;
    }

    if (status == 0 && (ferror(stdin) || fflush(stdout) == EOF || frame == 0)) status = 1;
    free(line);
    cairo_destroy(context);
    cairo_surface_destroy(surface);
    return status;
}
