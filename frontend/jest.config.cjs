module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  transform: {
    '^.+\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          module: 'commonjs',
          esModuleInterop: true,
          types: ['jest', '@testing-library/jest-dom'],
        },
        diagnostics: { ignoreCodes: [1343] },
      },
    ],
  },
  moduleNameMapper: {
    '^\.\./env$': '<rootDir>/src/__mocks__/env.ts',
    '\.(css)$': 'identity-obj-proxy',
  },
};
