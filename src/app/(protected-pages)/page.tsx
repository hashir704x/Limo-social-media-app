import { getSession } from "@/lib/auth-utils";


export default async function Home() {
  const session = await getSession();

  return <div>Home</div>;
}
