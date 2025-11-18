import { expect, beforeAll, afterEach, afterAll } from 'vitest'
import * as matchers from '@testing-library/jest-dom/matchers'
import { server } from './src/mocks/server'

expect.extend(matchers)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
