// @vitest-environment happy-dom
import FooBarPage from '../lld/foo-bar/FooBarPage';
import fixture from '../lld/foo-bar/__fixtures__/recording.json';
import { recordedConcurrencyUxCases } from './recordedConcurrencyUxCases';

recordedConcurrencyUxCases({ Page: FooBarPage, fixture, slug: 'foo-bar', label: 'Repetitions', field: 'n' });
