// @vitest-environment happy-dom
import H2OPage from '../lld/h2o/H2OPage';
import fixture from '../lld/h2o/__fixtures__/recording.json';
import { recordedConcurrencyUxCases } from './recordedConcurrencyUxCases';

recordedConcurrencyUxCases({ Page: H2OPage, fixture, slug: 'h2o', label: 'Molecules to bond', field: 'moleculeCount' });
