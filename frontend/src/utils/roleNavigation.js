export function getRoleHome(role) {

  switch (role) {

    case "ADMIN":
      return "/admin";

    case "AGENT":
      return "/agent";

    case "USER":
      return "/";

    default:
      return "/";
  }
}