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
//     exports.ParticleTraceDialog = void 0;
    //==================================================================================================
    ///
    //==================================================================================================
    class ParticleTraceDialog {
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        constructor(app, model) {
            this.m_particleTraceGroup = null;
            this.m_particleTraceAddSeedPointFromPicking = false;
            this.m_particleTraceAddGroupFromPicking = false;
            this.m_particleTraceAddGroupNumU = 10;
            this.m_particleTraceAddGroupNumV = 10;
            this.m_particleTraceAddGroupSpacing = 0.01;
            this.m_app = null;
            this.m_model = null;
            this.m_app = app;
            this.m_model = model;
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        updateParticleTraceGroup() {
            this.m_app.refreshAnimationActions();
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
        updateUI() {
            let modelDir = this.m_model.modelDirectory;
            let theDialog = $("#myModalDialog");
            let html = "";
            html += '<table><tr><td>';
            html += '<table>';
            html += '<tr><td><b>Compute Vector</b></td><td>';
            html += '<select id="PT_Vector">';
            html += '<option value="-1", class="ui-widget-content">None</option>';
            modelDir.vectorResultArray.forEach(vecRes => {
                html += '<option value="' + vecRes.id + '", class="ui-widget-content">' + vecRes.name + '</option>';
            });
            html += '</select>';
            html += '<tr><td><b>Map Scalar</b></td><td>';
            html += '<select id="PT_MapScalar">';
            html += '<option value="-1", class="ui-widget-content">None</option>';
            modelDir.scalarResultArray.forEach(sclRes => {
                html += '<option value="' + sclRes.id + '", class="ui-widget-content">' + sclRes.name + '</option>';
            });
            html += '</select>';
            html += '</td></tr>';
            html += '</table>';
            let bothDirChecked = this.m_particleTraceGroup.traceBothDirections ? ", checked" : "";
            html += '<input id="PT_Trace_both_ways", type="checkbox"' + bothDirChecked + '>Trace in both directions from the seed point</input>';
            html += '<table>';
            let addSingleChecked = this.m_particleTraceAddSeedPointFromPicking ? ", checked" : "";
            let addGroupChecked = this.m_particleTraceAddGroupFromPicking ? ", checked" : "";
            html += '<tr><td><b>Seed points:</b><td><b>Add from picking</b></td><td><input id="PT_Add_From_Picking", type="checkbox"' + addSingleChecked + '></input></td><td><b>Add group</b></td><td><input id="PT_Add_Group", type="checkbox"' + addGroupChecked + '></input></td></tr>';
            html += '</table>';
            if (this.m_particleTraceAddGroupFromPicking) {
                html += '<table>';
                html += '<tr><td>Num u: </td><td><input id="PT_Add_Group_Num_U", type="text", value="' + this.m_particleTraceAddGroupNumU + '"></input></td></tr>';
                html += '<tr><td>Num v: </td><td><input id="PT_Add_Group_Num_V", type="text", value="' + this.m_particleTraceAddGroupNumV + '"></input></td></tr>';
                html += '<tr><td>Spacing: </td><td><input id="PT_Add_Group_Spacing", type="text", value="' + this.m_particleTraceAddGroupSpacing.toFixed(6) + '"></input></td></tr>';
                html += '</table>';
            }
            else {
                html += '<div><ol id="PT_Seed_Points">';
                this.m_particleTraceGroup.seedPointArray.forEach(seedPoint => {
                    html += '<li class="ui-widget-content">' + this.vec3ToStr(seedPoint) + '</li>';
                });
                html += '</ol></div>';
                html += '<table>';
                html += '<tr><td><button id="PT_Delete_Seed_Point"">Delete</button> <button id="PT_Delete_All_Seed_Points"">Delete All</button></td></tr>';
                html += '<tr><td><input id="PT_Add_Coord", type="text"></input> <button id="PT_Add_Seed_Point" autofocus>Add</button> </td></tr>';
                html += '</table>';
            }
            html += '<h3>Visual appearance:</h3>';
            html += '<select id="PT_VisualStyle">';
            html += '<option value="CYLINDERS", class="ui-widget-content">Cylinders</option>';
            html += '<option value="SPHERES", class="ui-widget-content">Spheres</option>';
            html += '<option value="COMETS", class="ui-widget-content">Comets</option>';
            html += '</select>';
            let bb = this.m_model.getBoundingBox();
            let relativeRadius = this.m_particleTraceGroup.radius / bb.getExtent().getLength();
            html += '<table>';
            html += '<tr><td>Relative radius: </td><td><input id="PT_Radius", type="text", value="' + relativeRadius.toFixed(6) + '"></input></td></tr>';
            html += '<tr><td>Num animation steps: </td><td><input id="PT_Num_Anim_Steps", type="text", value="' + this.m_model.animation.particleTraceAnimationStepCount + '"></input></td></tr>';
            if (this.m_particleTraceGroup.visualizationStyle != cee.ug.ParticleTraceVisualizationStyle.CYLINDERS) {
                html += '<tr><td>Num pulses: </td><td><input id="PT_Num_Pulses", type="text", value="' + this.m_particleTraceGroup.pointSamplingPulseCount + '"></input></td></tr>';
            }
            if (this.m_particleTraceGroup.visualizationStyle == cee.ug.ParticleTraceVisualizationStyle.COMETS) {
                html += '<tr><td>Relative comet length: </td><td><input id="PT_Comets_Rel_Length", type="text", value="' + this.m_particleTraceGroup.relativeCometLength.toFixed(6) + '"></input></td></tr>';
            }
            html += '</table>';
            theDialog.html(html);
            const itemWidth = 220;
            $('#PT_Vector').width(itemWidth);
            $('#PT_MapScalar').width(itemWidth);
            $("#PT_Vector").val(this.m_particleTraceGroup.vectorResultId.toString());
            $("#PT_MapScalar").val(this.m_particleTraceGroup.mapScalarResultId.toString());
            let vizStyle = this.m_particleTraceGroup.visualizationStyle;
            if (vizStyle == cee.ug.ParticleTraceVisualizationStyle.CYLINDERS)
                $("#PT_VisualStyle").val("CYLINDERS");
            if (vizStyle == cee.ug.ParticleTraceVisualizationStyle.SPHERES)
                $("#PT_VisualStyle").val("SPHERES");
            if (vizStyle == cee.ug.ParticleTraceVisualizationStyle.COMETS)
                $("#PT_VisualStyle").val("COMETS");
            $("#PT_Seed_Points").selectable();
            // For the callbacks
            let dialog = this;
            $('#PT_Add_Coord').keypress(function (e) {
                if (e.which == 13) {
                    let pos = $("#PT_Add_Coord").val().split(" ");
                    if (pos.length == 3) {
                        dialog.m_particleTraceGroup.seedPointArray = dialog.m_particleTraceGroup.seedPointArray.concat(new cee.Vec3(parseFloat(pos[0]), parseFloat(pos[1]), parseFloat(pos[2])));
                    }
                    dialog.updateParticleTraceGroup();
                    dialog.updateUI();
                }
            });
            $("#PT_Add_Seed_Point").click(function () {
                let pos = $("#PT_Add_Coord").val().split(" ");
                if (pos.length == 3) {
                    dialog.m_particleTraceGroup.seedPointArray = dialog.m_particleTraceGroup.seedPointArray.concat(new cee.Vec3(parseFloat(pos[0]), parseFloat(pos[1]), parseFloat(pos[2])));
                }
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_Delete_Seed_Point").click(function () {
                $(".ui-selected", $("#PT_Seed_Points")).each(function () {
                    const index = $("#PT_Seed_Points li").index(this);
                    if (index >= 0) {
                        let newPointArr = dialog.m_particleTraceGroup.seedPointArray.slice();
                        newPointArr.splice(index, 1);
                        dialog.m_particleTraceGroup.seedPointArray = newPointArr;
                    }
                });
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_Delete_All_Seed_Points").click(function () {
                dialog.m_particleTraceGroup.seedPointArray = [];
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_Model_Outline").click(function () {
                dialog.m_model.setDrawStyleAllParts(cee.ug.DrawStyle.OUTLINE);
            });
            $("#PT_Model_Transparent").click(function () {
                for (let i = 0; i < dialog.m_model.partCount; ++i) {
                    let ps = dialog.m_model.getPartSettingsAt(i);
                    ps.drawStyle = cee.ug.DrawStyle.SURFACE;
                    ps.opacity = 0.5;
                }
            });
            $("#PT_Vector").on('change', function () {
                dialog.m_particleTraceGroup.vectorResultId = parseInt($("#PT_Vector").val());
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_MapScalar").on('change', function () {
                dialog.m_particleTraceGroup.mapScalarResultId = parseInt($("#PT_MapScalar").val());
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_Trace_both_ways").on('change', function () {
                dialog.m_particleTraceGroup.traceBothDirections = $("#PT_Trace_both_ways").is(':checked');
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $("#PT_Add_From_Picking").on('change', function () {
                dialog.m_particleTraceAddSeedPointFromPicking = $("#PT_Add_From_Picking").is(':checked');
                if (dialog.m_particleTraceAddSeedPointFromPicking) {
                    dialog.m_particleTraceAddGroupFromPicking = false;
                }
                dialog.updateUI();
            });
            $("#PT_Add_Group").on('change', function () {
                dialog.m_particleTraceAddGroupFromPicking = $("#PT_Add_Group").is(':checked');
                if (dialog.m_particleTraceAddGroupFromPicking) {
                    dialog.m_particleTraceAddSeedPointFromPicking = false;
                }
                dialog.updateUI();
            });
            $("#PT_VisualStyle").on('change', function () {
                let style = $("#PT_VisualStyle").val();
                if (style == "CYLINDERS")
                    dialog.m_particleTraceGroup.visualizationStyle = cee.ug.ParticleTraceVisualizationStyle.CYLINDERS;
                if (style == "SPHERES")
                    dialog.m_particleTraceGroup.visualizationStyle = cee.ug.ParticleTraceVisualizationStyle.SPHERES;
                if (style == "COMETS")
                    dialog.m_particleTraceGroup.visualizationStyle = cee.ug.ParticleTraceVisualizationStyle.COMETS;
                dialog.updateParticleTraceGroup();
                dialog.updateUI();
            });
            $('#PT_Radius').keypress(function (e) {
                if (e.which == 13) {
                    let bb = dialog.m_model.getBoundingBox();
                    let relativeRadius = parseFloat($('#PT_Radius').val());
                    dialog.m_particleTraceGroup.radius = relativeRadius * bb.getExtent().getLength();
                    dialog.updateParticleTraceGroup();
                    dialog.updateUI();
                }
            });
            $('#PT_Num_Anim_Steps').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_model.animation.particleTraceAnimationStepCount = parseInt($('#PT_Num_Anim_Steps').val());
                    dialog.updateUI();
                }
            });
            $('#PT_Num_Pulses').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_particleTraceGroup.pointSamplingPulseCount = parseInt($('#PT_Num_Pulses').val());
                    dialog.updateParticleTraceGroup();
                    dialog.updateUI();
                }
            });
            $('#PT_Comets_Rel_Length').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_particleTraceGroup.relativeCometLength = parseFloat($('#PT_Comets_Rel_Length').val());
                    dialog.updateParticleTraceGroup();
                    dialog.updateUI();
                }
            });
            $('#PT_Add_Group_Num_U').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_particleTraceAddGroupNumU = parseInt($('#PT_Add_Group_Num_U').val());
                }
            });
            $('#PT_Add_Group_Num_V').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_particleTraceAddGroupNumV = parseInt($('#PT_Add_Group_Num_V').val());
                }
            });
            $('#PT_Add_Group_Spacing').keypress(function (e) {
                if (e.which == 13) {
                    dialog.m_particleTraceAddGroupSpacing = parseFloat($('#PT_Add_Group_Spacing').val());
                }
            });
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        showDialog() {
            if (!this.m_particleTraceGroup) {
                let modelDir = this.m_model.modelDirectory;
                this.m_particleTraceGroup = this.m_model.addParticleTraceGroup();
                this.m_particleTraceGroup.vectorResultId = (modelDir.vectorResultArray.length > 0) ? modelDir.vectorResultArray[0].id : -1;
                this.m_particleTraceGroup.mapScalarResultId = (modelDir.scalarResultArray.length > 0) ? modelDir.scalarResultArray[0].id : -1;
                this.m_particleTraceGroup.seedPointArray = [];
                this.m_particleTraceGroup.traceBothDirections = true;
                // Setup default viz style
                let bb = this.m_model.getBoundingBox();
                let radius = bb.getExtent().getLength() / 800.0;
                this.m_particleTraceGroup.visualizationStyle = cee.ug.ParticleTraceVisualizationStyle.CYLINDERS;
                this.m_particleTraceGroup.pointSamplingPulseCount = 15;
                this.m_particleTraceGroup.relativeCometLength = 0.25 * (1 / this.m_particleTraceGroup.pointSamplingPulseCount);
                this.m_particleTraceGroup.radius = radius;
                this.m_particleTraceAddGroupSpacing = 4 * radius;
                this.m_model.animation.particleTraceAnimationStepCount = 300;
            }
            this.m_particleTraceAddSeedPointFromPicking = true;
            this.updateUI();
            let theDialog = $("#myModalDialog");
            theDialog.dialog({
                title: "Particle Traces",
                modal: false,
                width: 350,
                height: 500,
                position: { my: "right top", at: "left top", of: "#myToolBox" },
                buttons: {}
            }).css("font-size", "12px");
            let theApp = this;
            theDialog.on('dialogclose', function (event) {
                theApp.m_particleTraceAddSeedPointFromPicking = false;
            });
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        clearPickingSettings() {
            this.m_particleTraceAddGroupFromPicking = false;
            this.m_particleTraceAddSeedPointFromPicking = false;
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        handlePickingAction(point, normal) {
            if (this.m_particleTraceAddGroupFromPicking || this.m_particleTraceAddSeedPointFromPicking) {
                return this.addParticleTraceSeedPoint(point, normal);
            }
            return false;
        }
        //--------------------------------------------------------------------------------------------------
        ///
        //--------------------------------------------------------------------------------------------------
        addParticleTraceSeedPoint(point, normal) {
            if (this.m_particleTraceAddGroupFromPicking) {
                let numU = parseInt($('#PT_Add_Group_Num_U').val());
                let numV = parseInt($('#PT_Add_Group_Num_V').val());
                let groupSpacing = parseFloat($('#PT_Add_Group_Spacing').val());
                let newSeedPoints = cee.ug.ParticleTraceUtils.computeGridPoints(point, normal, numU, numV, groupSpacing);
                this.m_particleTraceGroup.seedPointArray = this.m_particleTraceGroup.seedPointArray.concat(newSeedPoints);
                this.m_particleTraceAddGroupFromPicking = false;
                this.m_particleTraceAddGroupNumU = numU;
                this.m_particleTraceAddGroupNumV = numV;
                this.m_particleTraceAddGroupSpacing = groupSpacing;
                this.updateParticleTraceGroup();
                this.updateUI();
                return true;
            }
            if (this.m_particleTraceAddSeedPointFromPicking) {
                this.m_particleTraceGroup.seedPointArray = this.m_particleTraceGroup.seedPointArray.concat(point);
                this.updateParticleTraceGroup();
                this.updateUI();
                return true;
            }
            return false;
        }
    }
    // exports.ParticleTraceDialog = ParticleTraceDialog;
// });
