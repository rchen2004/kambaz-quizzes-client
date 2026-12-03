import { redirect } from "next/navigation";

export default function Kambaz() {
  redirect("/dashboard"); 
  return (
      <div id="wd-kambaz">
      <h1>Kambaz</h1>
    </div>
    );
}