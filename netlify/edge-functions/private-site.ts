const expectedPasswordHash =
  "5468b428a6b190fd0eb8cca34a8289aa0de51f854372d59bee91be91478fecef";

function unauthorized(): Response {
  return new Response("Password required.", {
    status: 401,
    headers: {
      "Cache-Control": "no-store",
      "WWW-Authenticate": 'Basic realm="Private surprise", charset="UTF-8"',
    },
  });
}

async function matchesPassword(input: string): Promise<boolean> {
  const inputHash = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input)),
  );
  let difference = inputHash.length ^ (expectedPasswordHash.length / 2);

  for (let i = 0; i < inputHash.length; i++) {
    const expectedByte = Number.parseInt(expectedPasswordHash.slice(i * 2, i * 2 + 2), 16);
    difference |= inputHash[i] ^ expectedByte;
  }

  return difference === 0;
}

export default async function (request: Request, context: { next: () => Promise<Response> }): Promise<Response> {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Basic ")) {
    return unauthorized();
  }

  let credentials: string;
  try {
    const binary = atob(authorization.slice(6));
    credentials = new TextDecoder().decode(
      Uint8Array.from(binary, character => character.charCodeAt(0)),
    );
  } catch {
    return unauthorized();
  }

  const separator = credentials.indexOf(":");
  if (separator < 0) {
    return unauthorized();
  }

  const username = credentials.slice(0, separator);
  const password = credentials.slice(separator + 1);
  if (username !== "kratika" || !(await matchesPassword(password))) {
    return unauthorized();
  }

  return context.next();
}
