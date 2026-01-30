// Placeholder to satisfy Metro symbolication when stack traces reference InternalBytecode.js
// Some environments produce stack frames that point to an "InternalBytecode.js" path
// (Hermes/internal addresses). Metro attempts to read this file when rendering code frames
// during symbolication. Creating this placeholder prevents ENOENT errors in the dev server.

export default null;
