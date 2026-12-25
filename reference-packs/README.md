# Private reference packs

This directory contains the heavy private third-party reference payload used by the UI Motion catalog. It is intentionally separate from `skill/` and must not be published, bundled into Core installations, or copied into runtime primitives without a file-level license and provenance decision.

The Core catalog points to pack-relative guide paths. The loader reads metadata first and accesses one exact guide or asset only after a catalog match and a recorded reason.

Keep this directory in a private workspace or approved private storage. For Core-only installation, it is not copied. For a selected-pack installation, copy only the requested pack and configure `UI_MOTION_LIBRARY_ROOT` to its parent library directory.
