import Link from "next/link";
export default function NotFound() {
  return <main className="notfound"><h1 className="display lg">This cup is empty.</h1><Link className="btn" href="/">Return home</Link></main>;
}
