class TaskStore {
  constructor() {
    this.tasks = new Map();
    this.nextId = 1;
  }

  create(title, description = '') {
    const task = {
      id: this.nextId++,
      title,
      description,
      completed: false,
      parentId: null,
      createdAt: new Date().toISOString(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  createSubtask(parentId, title, description = '') {
    const parent = this.tasks.get(parentId);
    if (!parent) return { error: 'parent not found' };
    if (parent.parentId !== null) return { error: 'subtasks of subtasks are not allowed' };

    const task = {
      id: this.nextId++,
      title,
      description,
      completed: false,
      parentId,
      createdAt: new Date().toISOString(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  get(id) {
    return this.tasks.get(id) || null;
  }

  list() {
    return Array.from(this.tasks.values());
  }

  listSubtasks(parentId) {
    const parent = this.tasks.get(parentId);
    if (!parent) return null;
    return Array.from(this.tasks.values()).filter(t => t.parentId === parentId);
  }

  update(id, updates) {
    const task = this.tasks.get(id);
    if (!task) return null;

    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined) task.description = updates.description;
    if (updates.completed !== undefined) task.completed = updates.completed;

    return task;
  }

  delete(id) {
    if (!this.tasks.has(id)) return false;

    // Cascade delete: remove all subtasks of this task
    for (const [taskId, task] of this.tasks) {
      if (task.parentId === id) {
        this.tasks.delete(taskId);
      }
    }

    return this.tasks.delete(id);
  }
}

module.exports = { TaskStore };
