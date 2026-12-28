"use strict";
/// <reference path="./communicator.d.ts" />
class BodyMeshCreator {
    constructor(viewer) {
        this._viewer = viewer;
    }
    _lineArrToLoop(lineArr) {
        let lineArrCopy = lineArr.concat();
        let loopPnts = new Array(0);
        let floatArr = new Array(0);
        while (lineArrCopy.length) {
            const prevLen = lineArrCopy.length;
            for (let i = 0; i < lineArrCopy.length; i++) {
                const line = lineArrCopy[i];
                let stPnt = new Communicator.Point3(line[0], line[1], line[2]);
                let enPnt = new Communicator.Point3(line[3], line[4], line[5]);
                if (0 == loopPnts.length) {
                    loopPnts.push(stPnt);
                    loopPnts.push(enPnt);
                    lineArrCopy.splice(i, 1);
                    break;
                }
                else {
                    const loopSt = loopPnts[0];
                    const loopEn = loopPnts[loopPnts.length - 1];
                    if (loopEn.equals(stPnt)) {
                        loopPnts.push(enPnt);
                        lineArrCopy.splice(i, 1);
                        break;
                    }
                    else if (loopEn.equals(enPnt)) {
                        loopPnts.push(stPnt);
                        lineArrCopy.splice(i, 1);
                        break;
                    }
                    else if (loopSt.equals(enPnt)) {
                        loopPnts.unshift(stPnt);
                        lineArrCopy.splice(i, 1);
                        break;
                    }
                    else if (loopSt.equals(stPnt)) {
                        loopPnts.unshift(enPnt);
                        lineArrCopy.splice(i, 1);
                        break;
                    }
                }
            }
            if (prevLen == lineArrCopy.length)
                return floatArr;
        }
        for (let pnt of loopPnts) {
            floatArr.push(pnt.x);
            floatArr.push(pnt.y);
            floatArr.push(pnt.z);
        }
        return floatArr;
    }
    createMeshInstance(meshInstanceData, entityTag, parentNode) {
        return new Promise((resolve, reject) => {
            const nodeId = this._viewer.model.createNode(parentNode, String(entityTag), entityTag);
            this._viewer.model.createMeshInstance(meshInstanceData, nodeId).then((nodeId) => {
                resolve(nodeId);
            });
        });
    }
    addMesh(arr, matrix = null, instanceTag = null, parentNode) {
        return new Promise((resolve, reject) => {
            let bodyTag = arr[0];
            let faceMeshIDs = [];
            let edgeMeshIDs = [];
            let edgeCnt = 0;
            let faceId = 0;
            let faceRGB = new Array(3);
            let faceColorArr = new Array(0);
            let edgeGrArr = [];
            let meshData = new Communicator.MeshData();
            meshData.setFaceWinding(Communicator.FaceWinding.CounterClockwise);
            meshData.setManifold(true);
            let triCnt = 0;
            let entityTag = bodyTag;
            if (null != instanceTag) {
                entityTag = instanceTag;
            }
            if (2 > arr.length) {
                this._viewer.model.createNode(parentNode, String(entityTag), entityTag);
                let body = {
                    meshInstanceData: null,
                    instanceTag: instanceTag,
                    bodyTag: bodyTag,
                    faces: faceMeshIDs,
                    edges: edgeMeshIDs,
                };
                return resolve(body);
            }
            for (let i = 1; i < arr.length; i++) {
                let edgeId;
                if (edgeCnt == 0) {
                    faceId = arr[i++];
                    faceRGB[0] = Math.round(arr[i++] * 255);
                    faceRGB[1] = Math.round(arr[i++] * 255);
                    faceRGB[2] = Math.round(arr[i++] * 255);
                    faceColorArr.push(faceRGB.concat());
                }
                if (faceId == 0) {
                    edgeId = arr[i++];
                }
                let len = arr[i++];
                let meshArr = arr.slice(i, i + len);
                if (faceId != 0) {
                    // add face mesh data
                    i += len;
                    let normalArr = arr.slice(i, i + len);
                    let colorArr = [];
                    for (let i = 0; i < len / 3; i++) {
                        colorArr.push(faceRGB[0]);
                        colorArr.push(faceRGB[1]);
                        colorArr.push(faceRGB[2]);
                        colorArr.push(255);
                    }
                    meshData.addFaces(meshArr, normalArr, colorArr);
                    triCnt += len / 9;
                    faceMeshIDs.push(faceId);
                    faceId = 0;
                    i += len;
                    edgeCnt = arr[i];
                }
                else {
                    // Group edge
                    let flg = false;
                    for (let edgeGr of edgeGrArr) {
                        if (edgeGr.edgeId == edgeId) {
                            edgeGr.lineArr.push(meshArr);
                            flg = true;
                            break;
                        }
                    }
                    if (!flg) {
                        const edgeGr = {
                            edgeId: edgeId,
                            lineArr: [meshArr]
                        };
                        edgeGrArr.push(edgeGr);
                    }
                    edgeCnt--;
                    i += len - 1;
                }
            }
            for (let edgeGr of edgeGrArr) {
                const floatArr = this._lineArrToLoop(edgeGr.lineArr);
                if (floatArr.length) {
                    // add edge mash data
                    meshData.addPolyline(floatArr);
                    edgeMeshIDs.push(edgeGr.edgeId);
                }
            }
            // Group faces by same color
            let faceColorGrArr = new Array(0);
            for (let i = 0; i < faceColorArr.length; i++) {
                const faceColor = faceColorArr[i];
                let flg = false;
                for (let faceColorGr of faceColorGrArr) {
                    const grColor = faceColorGr.color;
                    if (grColor[0] == faceColor[0] && grColor[1] == faceColor[1] && grColor[2] == faceColor[2]) {
                        faceColorGr.faceIdArr.push(i);
                        flg = true;
                        break;
                    }
                }
                if (!flg) {
                    const faceColorGr = {
                        color: faceColor.concat(),
                        faceIdArr: [i]
                    };
                    faceColorGrArr.push(faceColorGr);
                }
            }
            // Get major color of the body
            let max = 0;
            let majorColor = [-1, -1, -1];
            let majorGrId = -1;
            for (let i = 0; i < faceColorGrArr.length; i++) {
                const faceColorGr = faceColorGrArr[i];
                if (max < faceColorGr.faceIdArr.length) {
                    max = faceColorGr.faceIdArr.length;
                    majorColor = faceColorGr.color;
                    majorGrId = i;
                }
            }
            let faceColor = new Communicator.Color(100, 100, 100);
            if (-1 != majorColor[0] && -1 != majorColor[1] && -1 != majorColor[2]) {
                faceColor.r = majorColor[0];
                faceColor.g = majorColor[1];
                faceColor.b = majorColor[2];
            }
            // Create body mesh
            this._viewer.model.createMesh(meshData).then((meshIdArr) => {
                let edgeColor = new Communicator.Color(0, 0, 0);
                let meshInstanceData = new Communicator.MeshInstanceData(meshIdArr, matrix, "body<" + entityTag + ">", faceColor, edgeColor);
                this.createMeshInstance(meshInstanceData, entityTag, parentNode).then((nodeId) => {
                    let body = {
                        meshInstanceData: meshInstanceData,
                        instanceTag: instanceTag,
                        bodyTag: bodyTag,
                        faces: faceMeshIDs,
                        edges: edgeMeshIDs,
                        triangleCnt: triCnt
                    };
                    resolve(body);
                });
            });
        });
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYm9keU1lc2hDcmVhdG9yLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vdHlwZXNjcmlwdC9ib2R5TWVzaENyZWF0b3IudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLDRDQUE0QztBQUU1QyxNQUFNLGVBQWU7SUFHakIsWUFBWSxNQUE4QjtRQUN0QyxJQUFJLENBQUMsT0FBTyxHQUFHLE1BQU0sQ0FBQztJQUMxQixDQUFDO0lBRUQsY0FBYyxDQUFFLE9BQW1CO1FBQy9CLElBQUksV0FBVyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUNuQyxJQUFJLFFBQVEsR0FBRyxJQUFJLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUM1QixJQUFJLFFBQVEsR0FBRyxJQUFJLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUM1QixPQUFPLFdBQVcsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUN4QixNQUFNLE9BQU8sR0FBRyxXQUFXLENBQUMsTUFBTSxDQUFDO1lBQ25DLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxXQUFXLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7Z0JBQzFDLE1BQU0sSUFBSSxHQUFhLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDdEMsSUFBSSxLQUFLLEdBQUcsSUFBSSxZQUFZLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQy9ELElBQUksS0FBSyxHQUFHLElBQUksWUFBWSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUMvRCxJQUFJLENBQUMsSUFBSSxRQUFRLENBQUMsTUFBTSxFQUFFLENBQUM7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