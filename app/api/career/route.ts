import { GET as handleCareerGet } from "./[playerId]/route";

export async function GET(req: Request) {
  return handleCareerGet(req);
}

