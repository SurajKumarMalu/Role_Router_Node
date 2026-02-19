using { managed } from '@sap/cds/common';
namespace my.app;

entity RoleRoute : managed{
  key ID        : UUID;
  roleSuffix   : String(100);   
  redirectUrl  : String(500);   
  active       : Boolean default true;
}