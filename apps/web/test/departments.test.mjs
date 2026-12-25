import assert from 'node:assert/strict'
import test from 'node:test'
import { departmentFromHash, departments, nextDepartment } from '../src/lib/public/departments.ts'

test('public footer fragments select the matching department only', () => {
  for (const department of departments) {
    assert.equal(departmentFromHash('#' + department.id), department)
  }
  assert.equal(departmentFromHash('#phong-ban'), undefined)
  assert.equal(departmentFromHash('#unknown'), undefined)
})

test('arrow keys wrap and Home/End select the first and last tabs', () => {
  const last = departments.length - 1
  assert.equal(nextDepartment(0, 'ArrowLeft'), departments[last])
  assert.equal(nextDepartment(last, 'ArrowRight'), departments[0])
  assert.equal(nextDepartment(0, 'ArrowRight'), departments[1])
  assert.equal(nextDepartment(1, 'ArrowLeft'), departments[0])
  assert.equal(nextDepartment(1, 'Home'), departments[0])
  assert.equal(nextDepartment(1, 'End'), departments[last])
  assert.equal(nextDepartment(1, 'Tab'), undefined)
})
