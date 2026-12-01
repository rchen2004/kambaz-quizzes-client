import Link from "next/link";

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h2>Ryan Chen</h2>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
          <li>
          <Link href="/labs/lab2/tailwind" id="wd-lab2-tailwind-link">Lab 2: Tailwind CSS</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4">Lab 4: Managing Client State</Link>
        </li>
        <li>
          <Link href="/labs/lab5">Lab 5: Express REST APIs</Link>
        </li>
        <li>
          <Link href="/labs/lab6">Lab 6: MongoDB</Link>
        </li>
        <li>
          <Link id="wd-github" href="https://github.com/rchen2004/kambaz-next-js-cs4550-fa26" target="_blank" rel="noreferrer">GitHub Repository</Link>
        </li>
      </ul>
    </div>
  );
}