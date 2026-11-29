// Simple classroom email example for Unit II 2.9.
// An external mail service is intentionally not required.
function prepareEmail(to, subject, message) {
  return { to, subject, message };
}

module.exports = { prepareEmail };
