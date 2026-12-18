function createInstanceManager({ repository }) {
  function deploy(activityID) {
    const existing = repository.findInstance(activityID);
    if (existing) {
      return existing;
    }
    return repository.saveInstance({
      activityID,
      createdAt: new Date().toISOString(),
    });
  }

  function existe(activityID) {
    return repository.findInstance(activityID) !== undefined;
  }

  return { deploy, existe };
}

module.exports = { createInstanceManager };