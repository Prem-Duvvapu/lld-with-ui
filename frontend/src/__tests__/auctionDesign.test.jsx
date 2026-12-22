// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import {render,screen,cleanup} from '@testing-library/react';
import {it,expect,afterEach} from 'vitest';
import ExtensibilityTab from '../components/design/ExtensibilityTab';
import data from '../data/design/auction';
afterEach(cleanup);
it('renders the actual Auction roadmap and all tradeoffs without a route boundary',()=>{
 render(<ExtensibilityTab extensibility={data.extensibility} tradeoffs={data.tradeoffs}/>);
 expect(screen.getByRole('heading',{name:/Architecture Tradeoffs/})).toBeInTheDocument();
 expect(screen.getByText(/No seller\/bidder role split/)).toBeInTheDocument();
 expect(screen.getByText(/System clock/)).toBeInTheDocument();
 expect(screen.getByText(/Live and sim bids share/)).toBeInTheDocument();
 expect(screen.getByText(/Generation isolation across reset/)).toBeInTheDocument();
});

