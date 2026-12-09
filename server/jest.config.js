module.exports = {
  testEnvironment: 'node',
  // Allow database fsync and bcrypt work on slower Windows machines and CI hosts.
  testTimeout: 30000,
  clearMocks: true,
};
