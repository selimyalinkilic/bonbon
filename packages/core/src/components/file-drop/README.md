# bb-file-drop

An area to drop files on or to choose them from, with a list of the chosen ones.

- `files` is an array of `File`; a form gets them under `name`, like from a native file input.
- `accept`, `max-size` (bytes) and `max-files` refuse files and say why; `bb-reject` carries them.
- It does not upload anything: read `files` on `change`, or submit the form.
- `label`, `description`, `error`, `required` and `disabled` work as on `bb-input`.

See `bb-file-drop.mdx` for the details.
