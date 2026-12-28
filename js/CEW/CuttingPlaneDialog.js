//##################################################################################################
//
//  Ceetron Envision for Web
//
//  --------------------------------------------------------------------------------------------
//  Copyright (C) 2016, Ceetron AS
//##################################################################################################
// define(["require", "exports", "../../Common/CeeEnvisionWebComponents"], function (require, exports, cee) {
//     "use strict";
//     Object.defineProperty(exports, "__esModule", { value: true });
//     exports.CuttingPlaneDialog = void 0;
    //==================================================================================================
    ///
    //==================================================================================================
    class CuttingPlaneDialog {
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        constructor(model) {
            this.m_model = null;
            this.m_cuttingPlanesCurrentPlaneIdx = -1;
            this.m_cuttingPlaneSetFromPicking = false;
            this.m_gridSliderMin = 0.001;
            this.m_gridSliderMax = 0.1;
            this.m_model = model;
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        handlePickingAction(point, normal) {
            if (this.m_cuttingPlaneSetFromPicking && this.m_cuttingPlanesCurrentPlaneIdx >= 0) {
                // Set current cutting plane from the point and normal
                let cuttingPlane = this.m_model.getCuttingPlaneAt(this.m_cuttingPlanesCurrentPlaneIdx);
                cuttingPlane.point = point;
                cuttingPlane.normal = normal;
                this.m_cuttingPlaneSetFromPicking = false;
                this.updateUI();
                return true;
            }
            return false;
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        vec3ToStr(value) {
            return value.x.toPrecision(6) + ' ' + value.y.toPrecision(6) + ' ' + value.z.toPrecision(6);
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        updateCutplaneFromSlider() {
            let value = $("#Cut_Normal_Slider").slider("value");
            let relVal = value / 1000;
            let cuttingPlane = this.m_model.getCuttingPlaneAt(this.m_cuttingPlanesCurrentPlaneIdx);
            let bb = this.m_model.getBoundingBox();
            cuttingPlane.point = cee.ug.CuttingPlaneUtils.getPositionFromRelativeNormalPosition(relVal, cuttingPlane.normal, bb);
            $("#Cut_Position").val(this.vec3ToStr(cuttingPlane.point));
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        updateGridSpacingFromSlider() {
            const value = $("#Grid_Spacing_Slider").slider("value");
            const relVal = value / 1000;
            let cuttingPlane = this.m_model.getCuttingPlaneAt(this.m_cuttingPlanesCurrentPlaneIdx);
            cuttingPlane.vectorGridSpacing = this.m_gridSliderMin + (this.m_gridSliderMax - this.m_gridSliderMin) * relVal;
            $("#Cut_GridSpacing").val(cuttingPlane.vectorGridSpacing.toPrecision(4));
        }
        //--------------------------------------------------------------------------------------------------
        updateUI() {
            let theDialog = $("#myModalDialog");
            let html = "";
            let dialog = this;
            if (this.m_cuttingPlanesCurrentPlaneIdx >= 0) {
                let allCp = this.m_model.getCuttingPlaneArray();
                html += '<table><tr><td>';
                html += '<select id="Cut_Plane_List">';
                allCp.forEach(cp => {
                    html += '<option value="' + allCp.indexOf(cp) + '", class="ui-widget-content">Plane ' + cp.id + '</option>';
                });
                html += '</select>';
                html += '</td><td><button id="Cut_Add_Plane" autofocus>Add</button> <button id="Cut_Delete_Plane"">Delete</button></td></tr>';
                html += '</table>';
                let cuttingPlane = this.m_model.getCuttingPlaneAt(this.m_cuttingPlanesCurrentPlaneIdx);
                if (!cuttingPlane) return;

                html += '<h3>Settings:</h3>';
                html += '<table>';
                html += '<tr><td><b>Position</b></td><td><input id="Cut_Position", type="text", value="' + this.vec3ToStr(cuttingPlane.point) + '"></input></td></tr>';
                html += '<tr><td></td><td><div id="Cut_Normal_Slider"></div></td></tr>';
                html += '<tr><td><b>Normal</b></td><td><input id="Cut_Normal", type="text", value="' + this.vec3ToStr(cuttingPlane.normal) + '"></input></td></tr>';
                html += '<tr><td><b>Axis:</b></td><td><button id="Cut_Normal_X">X</button> <button id="Cut_Normal_Y">Y</button> <button id="Cut_Normal_Z">Z</button> <button id="Cut_Normal_Invert">Invert</button></td></tr>';
                html += '<tr><td><b>Map Scalar</b></td><td>';
                html += '<select id="Cut_MapScalar">';
                html += '<option value="-1", class="ui-widget-content">None</option>';
                this.m_model.modelDirectory.scalarResultArray.forEach(sclRes => {
                    html += '<option value="' + sclRes.id + '", class="ui-widget-content">' + sclRes.name + '</option>';
                });
                html += '</select>';
                html += '</td></tr>';
                html += '<tr><td><b>Map Vector</b></td><td>';
                html += '<select id="Cut_MapVector">';
                html += '<option value="-1", class="ui-widget-content">None</option>';
                this.m_model.modelDirectory.vectorResultArray.forEach(vecRes => {
                    html += '<option value="' + vecRes.id + '", class="ui-widget-content">' + vecRes.name + '</option>';
                });
                html += '</select>';
                html += '</td></tr>';
                html += '<tr><td><b>Vector Grid</b></td><td><input id="Cut_GridSpacing", type="text", value="' + cuttingPlane.vectorGridSpacing + '"></input></td></tr>';
                html += '<tr><td></td><td><div id="Grid_Spacing_Slider"></div></td></tr>';
                if (cuttingPlane.clipping) {
                    html += '<tr><td><b>Clipping</b></td><td><input id="Cut_Clipping", type="checkbox", checked></input>  <b> - Pick to position:</b> <input id="Cut_PickToPosition", type="checkbox"></input></td></tr>';
                }
                else {
                    html += '<tr><td><b>Clipping</b></td><td><input id="Cut_Clipping", type="checkbox"></input> <b> - Pick to position:</b> <input id="Cut_PickToPosition", type="checkbox"></input></td></tr>';
                }
                if (cuttingPlane.showElementMesh) {
                    html += '<tr><td><b>Show Elt Mesh</b></td><td><input id="Cut_Elt_Mesh", type="checkbox", checked></input> ';
                }
                else {
                    html += '<tr><td><b>Show Elt Mesh</b></td><td><input id="Cut_Elt_Mesh", type="checkbox"></input> ';
                }
                if (cuttingPlane.opacity < 0.9) {
                    html += ' <b>Transparent</b> <input id="Cut_Transp", type="checkbox", checked></input></td></tr>';
                }
                else {
                    html += ' <b>Transparent</b> <input id="Cut_Transp", type="checkbox"></input></td></tr>';
                }
                html += '<tr><td></td></tr>';
                html += '</table>';
                theDialog.html(html);
                const itemWidth = 220;
                $('#Cut_Position').width(itemWidth);
                $('#Cut_Normal').width(itemWidth);
                $('#Cut_GridSpacing').width(itemWidth);
                $('#Cut_MapScalar').width(itemWidth);
                $('#Cut_MapVector').width(itemWidth);
                $("#Cut_MapScalar").val(cuttingPlane.mapScalarResultId.toString());
                $("#Cut_MapVector").val(cuttingPlane.mapVectorResultId.toString());
                $('#Cut_Position').keypress(function (e) {
                    if (e.which == 13) {
                        let position = $("#Cut_Position").val().split(" ");
                        let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                        if (position.length == 3) {
                            cuttingPlane.point = new cee.Vec3(parseFloat(position[0]), parseFloat(position[1]), parseFloat(position[2]));
                        }
                    }
                });
                $('#Cut_Normal').keypress(function (e) {
                    if (e.which == 13) {
                        let normal = $("#Cut_Normal").val().split(" ");
                        let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                        if (normal.length == 3) {
                            cuttingPlane.normal = new cee.Vec3(parseFloat(normal[0]), parseFloat(normal[1]), parseFloat(normal[2]));
                        }
                    }
                });
                $("#Cut_MapScalar").on('change', function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.mapScalarResultId = parseInt($("#Cut_MapScalar").val());
                });
                $("#Cut_MapVector").on('change', function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.mapVectorResultId = parseInt($("#Cut_MapVector").val());
                });
                $("#Cut_Clipping").on('change', function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.clipping = $("#Cut_Clipping").is(':checked');
                });
                $("#Cut_Elt_Mesh").on('change', function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.showElementMesh = $("#Cut_Elt_Mesh").is(':checked');
                });
                $("#Cut_Transp").on('change', function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.opacity = $("#Cut_Transp").is(':checked') ? 0.5 : 1.0;
                });
                $("#Cut_PickToPosition").on('change', function () {
                    dialog.m_cuttingPlaneSetFromPicking = $("#Cut_PickToPosition").is(':checked');
                });
                $('#Cut_GridSpacing').keypress(function (e) {
                    if (e.which == 13) {
                        let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                        cuttingPlane.vectorGridSpacing = parseFloat($("#Cut_GridSpacing").val());
                    }
                });
                let normalSlider = $("#Cut_Normal_Slider");
                normalSlider.slider({
                    orientation: "horizontal",
                    max: 1000,
                    value: 500,
                    slide: this.updateCutplaneFromSlider.bind(this),
                    change: this.updateCutplaneFromSlider.bind(this)
                });
                $("#Cut_Normal_Slider").slider().width(itemWidth);
                // Set slider position from cutting plane
                let bb = dialog.m_model.getBoundingBox();
                let normalSliderPos = cee.ug.CuttingPlaneUtils.getRelativeNormalPosition(cuttingPlane.point, cuttingPlane.normal, bb) * 1000;
                $("#Cut_Normal_Slider").slider('value', normalSliderPos);
                let gridSlider = $("#Grid_Spacing_Slider");
                gridSlider.slider({
                    orientation: "horizontal",
                    max: 1000,
                    value: 500,
                    slide: this.updateGridSpacingFromSlider.bind(this),
                    change: this.updateGridSpacingFromSlider.bind(this)
                });
                $("#Grid_Spacing_Slider").slider().width(itemWidth);
                // Set slider position from cutting plane
                let relVal = (cuttingPlane.vectorGridSpacing - this.m_gridSliderMin) / (this.m_gridSliderMax - this.m_gridSliderMin);
                let gridSliderValue = Math.min(1000, Math.max(1000 * relVal, 0));
                $("#Grid_Spacing_Slider").slider('value', gridSliderValue);
                $("#Cut_Plane_List").val(dialog.m_cuttingPlanesCurrentPlaneIdx.toString());
                $("#Cut_Plane_List").on('change', function () {
                    dialog.m_cuttingPlanesCurrentPlaneIdx = parseInt($("#Cut_Plane_List").val());
                    dialog.updateUI();
                });
                $("#Cut_Delete_Plane").click(function () {
                    let planeIdx = $("#Cut_Plane_List").val();
                    if (planeIdx >= 0) {
                        let planeId = dialog.m_model.getCuttingPlaneAt(planeIdx).id;
                        dialog.m_model.deleteCuttingPlaneById(planeId);
                    }
                    dialog.updateUI();
                });
                $("#Cut_Normal_X").click(function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.normal = new cee.Vec3(1, 0, 0);
                    $("#Cut_Normal").val("1 0 0");
                });
                $("#Cut_Normal_Y").click(function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.normal = new cee.Vec3(0, 1, 0);
                    $("#Cut_Normal").val("0 1 0");
                });
                $("#Cut_Normal_Z").click(function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.normal = new cee.Vec3(0, 0, 1);
                    $("#Cut_Normal").val("0 0 1");
                });
                $("#Cut_Normal_Invert").click(function () {
                    let cuttingPlane = dialog.m_model.getCuttingPlaneAt(dialog.m_cuttingPlanesCurrentPlaneIdx);
                    cuttingPlane.normal = cee.Vec3.from(cuttingPlane.normal).getNegated();
                    $("#Cut_Normal").val(dialog.vec3ToStr(cuttingPlane.normal));
                });
            }
            else {
                html += '<button id="Cut_Add_Plane">Add Cutting Plane</button>';
                theDialog.html(html);
            }
            $("#Cut_Add_Plane").click(function () {
                let plane = dialog.m_model.addCuttingPlane();
                let box = dialog.m_model.getBoundingBox();
                plane.point = box.getCenter();
                plane.normal = new cee.Vec3(0, 0, 1);
                plane.clipping = true;
                plane.vectorGridSpacing = 0.1;
                plane.mapScalarResultId = (dialog.m_model.modelDirectory.scalarResultArray.length > 0) ? dialog.m_model.modelDirectory.scalarResultArray[0].id : -1;
                plane.mapVectorResultId = -1;
                if (dialog.m_model.modelSpec.fringesResultId >= 0) {
                    plane.mapScalarResultId = dialog.m_model.modelSpec.fringesResultId;
                }
                dialog.m_cuttingPlanesCurrentPlaneIdx = dialog.m_model.cuttingPlaneCount - 1;
                dialog.updateUI();
            });
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        showDialog() {
            if (this.m_model.cuttingPlaneCount == 0) {
                let defaultCuttingPlane = this.m_model.addCuttingPlane();
                let box = this.m_model.getBoundingBox();
                defaultCuttingPlane.point = box.getCenter();
                defaultCuttingPlane.normal = new cee.Vec3(0, 0, 1);
                defaultCuttingPlane.clipping = true;
                defaultCuttingPlane.vectorGridSpacing = 0.05;
                defaultCuttingPlane.mapScalarResultId = (this.m_model.modelDirectory.scalarResultArray.length > 0) ? this.m_model.modelDirectory.scalarResultArray[0].id : -1;
                defaultCuttingPlane.mapVectorResultId = -1;
                if (this.m_model.modelSpec.fringesResultId >= 0) {
                    defaultCuttingPlane.mapScalarResultId = this.m_model.modelSpec.fringesResultId;
                }
                this.m_cuttingPlanesCurrentPlaneIdx = 0;
            }
            this.updateUI();
            let theDialog = $("#myModalDialog");
            theDialog.dialog({
                title: "Cutting Planes",
                modal: false,
                width: 340,
                height: 405,
                position: { my: "right top", at: "left top", of: "#myToolBox" },
                buttons: {}
            }).css("font-size", "12px");
        }
    }
    // exports.CuttingPlaneDialog = CuttingPlaneDialog;
// });
