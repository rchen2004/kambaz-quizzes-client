import "@/app/labs/lab2/tailwind/utilities.css";
import Connection from "./Connection";
import Todos from "./Todos";
import Users from "@/app/(kambaz)/account/users/page";

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}