import handler from "@tanstack/react-start/server-entry";

export default {
  fetch(req: Request): Promise<Response> | Response {
    return handler.fetch(req);
  },
};
