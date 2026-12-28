declare const Netlify: {
  env: {
    get(name: string): string | undefined;
  };
};

function unauthorized(): Response {
  return new Response("Password required.", {
    status: 401,
    headers: {
      "Cache-Control": "no-store",
      "WWW-Authenticate": 'Basic realm="Private surprise", charset="UTF-8"',
    },
  });
}

function matchesPassword(input: string, expected: string): boolean {
  const inputBytes = new TextEncoder().encode(input);
  const expectedBytes = new TextEncoder().encode(expected);
  let difference = inputBytes.length ^ expectedBytes.length;
  const length = Math.max(inputBytes.length, expectedBytes.length);

  for (let i = 0; i < length; i++) {
    difference |= (inputBytes[i] ?? 0) ^ (expectedBytes[i] ?? 0);
  }

  return difference === 0;
}

export default async function (request: Request, context: { next: () => Promise<Response> }): Promise<Response> {
  const sitePassword = Netlify.env.get("SITE_PASSWORD");
  if (!sitePassword) {
    return new Response("Site access is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Basic ")) {
    return unauthorized();
  }

  try {
    const binary = atob(authorization.slice(6));
    const credentials = new TextDecoder().decode(
      Uint8Array.from(binary, character => character.charCodeAt(0)),
    );
    const separator = credentials.indexOf(":");
    const username = credentials.slice(0, separator);
    const password = credentials.slice(separator + 1);

    if (separator < 0 || username !== "viewer" || !matchesPassword(password, sitePassword)) {
      return unauthorized();
    }
  } catch {
    return unauthorized();
  }

  return context.next();
}
