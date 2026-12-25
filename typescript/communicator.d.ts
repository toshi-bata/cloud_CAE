// Exposes the types of @ts3d-hoops/web-viewer as the global `Communicator` namespace,
// matching the IIFE build loaded in cloud_CAE.html.
import * as C from '@ts3d-hoops/web-viewer';

declare global {
    export import Communicator = C;
}
