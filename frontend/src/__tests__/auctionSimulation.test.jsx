// @vitest-environment happy-dom
import "@testing-library/jest-dom/vitest";
import {render,screen,fireEvent,cleanup,waitFor} from "@testing-library/react";
import {vi,describe,it,expect,afterEach,beforeEach} from "vitest";
import AuctionPage from "../lld/auction/AuctionPage";
import * as api from "../lld/auction/api";
vi.mock("../lld/auction/api");
vi.mock("../components/LldPage",()=>({default:({children})=><>{(Array.isArray(children)?children:[children]).map((c,i)=>typeof c==="function"?<div key={i}>{c("simulation")}</div>:c)}</>}));
const snapshot={auctions:[{id:1,itemName:"Vintage Guitar",currentBid:100,incrementValue:10,status:"ACTIVE",endTime:Date.now()+600000}],bidders:[{id:1,name:"Alice"},{id:2,name:"Bob"}],notifications:[],events:[]};
beforeEach(()=>{sessionStorage.removeItem("lld-auction-workspace-v1");vi.resetAllMocks();api.simReset.mockResolvedValue(snapshot);api.simSnapshot.mockResolvedValue(snapshot);api.simPlaceBid.mockResolvedValue(snapshot)});
afterEach(cleanup);
const next=()=>fireEvent.click(screen.getByRole("button",{name:/Next:/}));
async function atLowBid(){render(<AuctionPage/>);fireEvent.click(screen.getByRole("button",{name:/Start Simulation/}));await screen.findByText(/Step 1 of/);for(let i=1;i<=3;i++){next();await screen.findByText(new RegExp("Step "+(i+1)+" of"));}}
describe("Auction sandbox ownership",()=>{
 it("guards reset and aborts it on departure",async()=>{let finish;api.simReset.mockReturnValue(new Promise(r=>finish=r));render(<AuctionPage/>);const button=screen.getByRole("button",{name:/Start Simulation/});fireEvent.click(button);fireEvent.click(button);expect(api.simReset).toHaveBeenCalledTimes(1);const signal=api.simReset.mock.calls[0][0];expect(button).toBeDisabled();cleanup();expect(signal.aborted).toBe(true);finish(snapshot);});
 it("advances for the expected typed rejection",async()=>{await atLowBid();api.simPlaceBid.mockRejectedValueOnce(Object.assign(new Error("Too low"),{status:400,body:{code:"BidTooLowException"}}));next();await screen.findByText(/Step 5 of/);expect(screen.getByRole("status")).toHaveTextContent("Rejected as expected");});
 it("does not disguise a network failure as a business rejection",async()=>{await atLowBid();api.simPlaceBid.mockRejectedValueOnce(Object.assign(new Error("Network offline"),{status:0}));next();await screen.findByText(/Outcome unknown/);expect(screen.getByRole("button",{name:/Next:/})).toBeDisabled();expect(screen.getByText("Step failed: Network offline")).toBeInTheDocument();expect(screen.queryByText(/Rejected as expected/)).toBeNull();});
 it("restores focus to the next control after start",async()=>{render(<AuctionPage/>);fireEvent.click(screen.getByRole("button",{name:/Start Simulation/}));await waitFor(()=>expect(screen.getByRole("button",{name:/Next:/})).toHaveFocus());});
});
