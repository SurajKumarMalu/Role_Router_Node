using my.app as db from '../db/roles';

service RoleAdminService {

  entity RoleRoute as projection on db.RoleRoute;

}