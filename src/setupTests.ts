// src/setupTests.ts
import '@testing-library/jest-dom';
import fetchMock from 'jest-fetch-mock';

fetchMock.enableMocks();
(globalThis.fetch as typeof fetchMock).enableMocks();
