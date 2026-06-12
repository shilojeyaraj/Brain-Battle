// Makes @testing-library/jest-dom custom matchers (toBeInTheDocument, etc.)
// visible to `tsc --noEmit`. The matchers are registered at runtime in
// jest.setup.js, but that file is JS and not part of the type program, so this
// declaration wires the type augmentation into the TypeScript compilation.
import '@testing-library/jest-dom'
