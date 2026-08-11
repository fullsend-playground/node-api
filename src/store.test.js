const { describe, it } = require('node:test');
const assert = require('node:assert');
const { TaskStore } = require('./store');

describe('TaskStore', () => {
  it('creates a task with auto-incrementing id', () => {
    const store = new TaskStore();
    const task = store.create('Buy groceries', 'Milk and eggs');
    assert.strictEqual(task.id, 1);
    assert.strictEqual(task.title, 'Buy groceries');
    assert.strictEqual(task.description, 'Milk and eggs');
    assert.strictEqual(task.completed, false);
  });

  it('lists all tasks', () => {
    const store = new TaskStore();
    store.create('Task 1');
    store.create('Task 2');
    const tasks = store.list();
    assert.strictEqual(tasks.length, 2);
  });

  it('gets a task by id', () => {
    const store = new TaskStore();
    store.create('Find me');
    const task = store.get(1);
    assert.strictEqual(task.title, 'Find me');
  });

  it('returns null for non-existent task', () => {
    const store = new TaskStore();
    assert.strictEqual(store.get(999), null);
  });

  it('updates a task', () => {
    const store = new TaskStore();
    store.create('Original');
    const updated = store.update(1, { title: 'Updated', completed: true });
    assert.strictEqual(updated.title, 'Updated');
    assert.strictEqual(updated.completed, true);
  });

  it('deletes a task', () => {
    const store = new TaskStore();
    store.create('Delete me');
    assert.strictEqual(store.delete(1), true);
    assert.strictEqual(store.get(1), null);
  });

  it('creates a task with parentId null by default', () => {
    const store = new TaskStore();
    const task = store.create('Top-level task');
    assert.strictEqual(task.parentId, null);
  });
});

describe('TaskStore - Subtasks', () => {
  it('creates a subtask under a valid parent', () => {
    const store = new TaskStore();
    const parent = store.create('Parent task');
    const subtask = store.createSubtask(parent.id, 'Child task', 'Details');
    assert.strictEqual(subtask.parentId, parent.id);
    assert.strictEqual(subtask.title, 'Child task');
    assert.strictEqual(subtask.description, 'Details');
    assert.strictEqual(subtask.completed, false);
    assert.ok(subtask.id > parent.id);
  });

  it('returns error when creating subtask under non-existent parent', () => {
    const store = new TaskStore();
    const result = store.createSubtask(999, 'Orphan task');
    assert.deepStrictEqual(result, { error: 'parent not found' });
  });

  it('rejects creating a subtask of a subtask (single-level nesting)', () => {
    const store = new TaskStore();
    const parent = store.create('Parent');
    const subtask = store.createSubtask(parent.id, 'Child');
    const result = store.createSubtask(subtask.id, 'Grandchild');
    assert.deepStrictEqual(result, { error: 'subtasks of subtasks are not allowed' });
  });

  it('lists subtasks of a parent', () => {
    const store = new TaskStore();
    const parent = store.create('Parent');
    store.createSubtask(parent.id, 'Child 1');
    store.createSubtask(parent.id, 'Child 2');
    const subtasks = store.listSubtasks(parent.id);
    assert.strictEqual(subtasks.length, 2);
    assert.strictEqual(subtasks[0].title, 'Child 1');
    assert.strictEqual(subtasks[1].title, 'Child 2');
  });

  it('returns null when listing subtasks of non-existent parent', () => {
    const store = new TaskStore();
    assert.strictEqual(store.listSubtasks(999), null);
  });

  it('returns empty array when parent has no subtasks', () => {
    const store = new TaskStore();
    const parent = store.create('Parent');
    const subtasks = store.listSubtasks(parent.id);
    assert.deepStrictEqual(subtasks, []);
  });

  it('cascade deletes subtasks when parent is deleted', () => {
    const store = new TaskStore();
    const parent = store.create('Parent');
    const child1 = store.createSubtask(parent.id, 'Child 1');
    const child2 = store.createSubtask(parent.id, 'Child 2');
    store.delete(parent.id);
    assert.strictEqual(store.get(parent.id), null);
    assert.strictEqual(store.get(child1.id), null);
    assert.strictEqual(store.get(child2.id), null);
  });

  it('GET /tasks returns all tasks including subtasks (backward compat)', () => {
    const store = new TaskStore();
    store.create('Parent');
    store.createSubtask(1, 'Child');
    const all = store.list();
    assert.strictEqual(all.length, 2);
  });

  it('only returns subtasks belonging to the specified parent', () => {
    const store = new TaskStore();
    const parent1 = store.create('Parent 1');
    const parent2 = store.create('Parent 2');
    store.createSubtask(parent1.id, 'Child of P1');
    store.createSubtask(parent2.id, 'Child of P2');
    const subtasks1 = store.listSubtasks(parent1.id);
    assert.strictEqual(subtasks1.length, 1);
    assert.strictEqual(subtasks1[0].title, 'Child of P1');
    const subtasks2 = store.listSubtasks(parent2.id);
    assert.strictEqual(subtasks2.length, 1);
    assert.strictEqual(subtasks2[0].title, 'Child of P2');
  });
});
