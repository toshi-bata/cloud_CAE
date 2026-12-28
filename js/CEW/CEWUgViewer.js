class CEWUgViewer {
    constructor() {
        this._session = null;
        this._viewer = null;
        this._remoteModel = null;
        this._markupModel = null;
        this._currentModel = null;
        this._scale = 0.001;
        this._isMesh = false;
    }

    startApp(reverseProxy) {
        // Construct the URL to the C3Server
        const c3Port = getURLParameter('ugServerPort') || 8998;
        const protocol = window.location.protocol == 'https:' ? 'https://' : 'http://';
        let vizServerUrl = protocol + (window.location.hostname ? window.location.hostname : "localhost") + ":" + c3Port;
        if (undefined != reverseProxy) {
            vizServerUrl = protocol + (window.location.hostname ? window.location.hostname : "localhost");
        }
        console.log("Connecting to UgServer using url: " + vizServerUrl);

        const socket = io(vizServerUrl, {reconnection:false});
        socket.on('connect_error', function () {
            socket.disconnect();
            alert("Error with connection to UgServer. Check that you have a server running on: " + vizServerUrl);
            return;
        });

        // Create the session and the viwer 
        this._session = new cee.CloudSession();

        const canvas = document.getElementById("myGlCanvas");
        this._viewer = this._session.addViewer(canvas);
        if (!this._viewer) {
            alert("No WebGL support");
        }

        // Create the remote model using the socket connection
        this._remoteModel = new cee.ug.RemoteModel(socket);
        const view = this._viewer.addView();
        view.addModel(this._remoteModel);

        // Create a markup model
        this._markupModel = new cee.mrk.MarkupModel();
        this._markupModel.name = "MarkupModel";
        view.addModel(this._markupModel);
        const partLabels = this._markupModel.addLabelsPart();
        const appear = partLabels.attachmentAppearance;
        appear.anchorPointSize = 10;
        appear.arrowHeadLength = 10;
        appear.arrowHeadWidth = 10;
        appear.type = cee.mrk.LabelAttachmentType.ARROW;

        partLabels.drawMode = cee.mrk.LabelDrawMode.ALWAYS_IN_FRONT;

        // Set pan
        view.navigation.config.rightMouseButton.noModifier = cee.NavigationType.PAN;

        // View Overlay
        view.overlay.legendsPosition = cee.OverlayItemPosition.MIDDLE_RIGHT;
        view.overlay.stepTextVisible = false;

        // Setup picking
        // const myPickHelper = new cee.ug.RemoteModelPickHelper(this._viewer);
        // myPickHelper.setPickResultCallback(function(pickResult) {
        //     //alert("Hit partId: " + pickResult.hitItem.objectId + " - Element: " + pickResult.hitItem.elementIndex + " Type: " + pickResult.hitItem.elementType);
        //     if (pickResult.hitItem.elementResult) {
        //         $("#dataInfo").html("Result: " + Math.floor(pickResult.hitItem.elementResult));
        //     }
        //     else {
        //         $("#dataInfo").html("");
        //     }
        // });

        // Open the model - blank for default model
        // this._remoteModel.openModel("");

        // Setup timer to keep the session viewer up-to-date
        requestAnimationFrame(this._myAnimationFrameCallback.bind(this));

        window.addEventListener('resize',  () => this._handleWindowResizeEvent(), false);
        this._handleWindowResizeEvent();
    }

    _handleWindowResizeEvent() {
        const canvasWidth = window.innerWidth;
        const canvasHeight = window.innerHeight;

        this._viewer.resizeViewer(canvasWidth, canvasHeight);
    }

    _myAnimationFrameCallback(highResTimestamp) {
        this._session.handleAnimationFrameCallback(highResTimestamp);
        requestAnimationFrame(this._myAnimationFrameCallback.bind(this));
    }

    toggleModelMesh() {
        // Toggle between surface and surface + element mesh for all parts
        for (let ps of this._remoteModel.getPartSettingsArray()) {
            if (ps.drawStyle == cee.ug.DrawStyle.SURFACE) {
                ps.drawStyle = cee.ug.DrawStyle.SURFACE_MESH;
                this._isMesh = true;
            } else {
                ps.drawStyle = cee.ug.DrawStyle.SURFACE;
                this._isMesh = false;
            }
        }
    }

    toggleOpacity() {
        // Toggle between surface and surface + element mesh for all parts
        for (let ps of this._remoteModel.getPartSettingsArray()) {
            if (1 == ps.opacity) {
                ps.opacity = 0.25;
            } else {
                ps.opacity = 1.0;
            }
        }
    }

    openModel(modelName, hcCamera) {
        return new Promise((resolve, reject) => {
            if (this._remoteModel.animation.isAnyAnimationRunning()) {
                this._remoteModel.animation.runAnimation(false);
            }

            let labelsPart = this._markupModel.getPartAt(0);
            if (labelsPart.labelCount) {
                labelsPart.deleteAll();
            }

            this._remoteModel.openModel(modelName, (Error, RemoteModel) => {
                if (hcCamera) {
                    this.setCamera(hcCamera);

                    let view = this._viewer.getViewAt(0);
                    view.operators.push(new cee.NavigationOperator());
                }

                for (let ps of this._remoteModel.getPartSettingsArray()) {
                    ps.drawStyle = cee.ug.DrawStyle.SURFACE_MESH;
                }
                this._isMesh = true;
                this._currentModel = modelName;
                resolve();
            });
        });
    }

    getModel() {
        return this._remoteModel;
    }

    getView() {
        return this._viewer.getViewAt(0);
    }

    getCamera() {
        let view = this._viewer.getViewAt(0);
        return view.camera;
    }

    setCamera(hcCamera) {
        const pos = hcCamera.getPosition().scale(this._scale);
        const tar = hcCamera.getTarget().scale(this._scale);
        const up = hcCamera.getUp();
        const height = hcCamera.getHeight() * this._scale;
        const projection = hcCamera.getProjection();

        let view = this._viewer.getViewAt(0);

        if (0 == projection) {
            view.camera.setProjectionAsPerspective(22.5, view.camera.nearPlane, view.camera.farPlane);
        }
        else if (1 == projection) {
            view.camera.setProjectionAsOrtho(height, view.camera.nearPlane, view.camera.farPlane);
        }

        view.camera.setFromLookAt(new cee.Vec3(pos.x, pos.y, pos.z), new cee.Vec3(tar.x, tar.y, tar.z), new cee.Vec3(up.x, up.y, up.z));
        view.requestRedraw();
    }

    getCurrentModel() {
        return this._currentModel;
    }

    getScalerResults() {
        const modelDir = this._remoteModel.modelDirectory;
        if (null == modelDir) {
            return null;
        }

        if (0 < modelDir.scalarResultArray.length) {
            return modelDir.scalarResultArray;
        }
        else {
            return null;
        }
    }

    showScalarResult(scalarId) {
        const modelDir = this._remoteModel.modelDirectory;
        const modelSpec = this._remoteModel.modelSpec;

        if (modelDir.scalarResultArray.length > 0) {
            modelSpec.fringesResultId = scalarId;

            const scalerName = modelDir.scalarResultArray[scalarId].name;
            if (0 == scalerName.indexOf("vonMises")) {
                this._remoteModel.setColorLegendTitle(scalarId, scalerName + " (MPa)");

                let scalarSettings = this._remoteModel.getScalarSettingsById(scalarId);
                scalarSettings.scalingFirstDegreeTerm = 1e-6;
            }
        } 
    }

    setupAnimation(frame, type, scale) {
        const modelDir = this._remoteModel.modelDirectory;
        if (modelDir) {
            if (0 < modelDir.scalarResultArray.length) {
                this._remoteModel.modelSpec.modeShapeFrameCount = frame;
                this._remoteModel.modelSpec.modeShapeInterpolateScalars = true;
                this._remoteModel.modelSpec.modeShapeAnimationType = type;  
    
                this._remoteModel.modelSpec.displacementResultId = 0;
                const settings = this._remoteModel.getDisplacementSettingsById(this._remoteModel.modelSpec.displacementResultId);
                settings.scaleFactor = scale;

                this._remoteModel.animation.setFirstFrame();

                let view = this._viewer.getViewAt(0);
                view.overlay.stepTextVisible = true;

                return true;
            }
        }
        return false;
    }

    AnimationStart() {
        this._remoteModel.animation.setFirstFrame();
    }

    AnimationBack() {
        this._remoteModel.animation.setPreviousFrame();
    }

    AnimationPlay() {
        const isAnimRunning = this._remoteModel.animation.isAnyAnimationRunning();

        if (!isAnimRunning) {
            this._remoteModel.animation.runAnimation(true);
        }
        else {
            this._remoteModel.animation.runAnimation(false);
        }
    }

    AnimationForward() {
        this._remoteModel.animation.setNextFrame();
    }

    AnimationEnd() {
        this._remoteModel.animation.setLastFrame();
    }

    Reload() {
        return new Promise((resolve, reject) => {
            if (null != this._currentModel) {
                this.openModel(this._currentModel).then(() => {
                    resolve();
                });
            }
            resolve();
        });
    }

    toggleNodeAveraged() {
        let modelDir = this._remoteModel.modelDirectory;
        let modelSpec = this._remoteModel.modelSpec;

        if (modelDir.scalarResultArray.length > 0) {
            const scalarId = modelSpec.fringesResultId;
            if (-1 < scalarId) {
                let scalarSettings = this._remoteModel.getScalarSettingsById(scalarId);
                scalarSettings.nodeAveragedValues = !scalarSettings.nodeAveragedValues;
            }
        } 
    }

    toggleMaxValue() {
        const modelSpec = this._remoteModel.modelSpec;
        const scalarId = modelSpec.fringesResultId;

        if (0 > scalarId) return;

        let labelsPart = this._markupModel.getPartAt(0);

        if (labelsPart.labelCount) {
            labelsPart.deleteAll();
        }
        else {
            const query = new cee.ug.QueryResultMinMax(this._remoteModel);
            query.executeQuery(scalarId, cee.ug.ResultType.SCALAR, (results) => {
                let maxVal = results.maximumItem.value;
                const pos = results.maximumItem.position;

                const modelDir = this._remoteModel.modelDirectory;
                const scalerName = modelDir.scalarResultArray[scalarId].name;

                let labelText = "Max ";
                if (0 == scalerName.indexOf("vonMises")) {
                    // Pa to MPa
                    maxVal *= 1.0e-6;
                    maxVal = maxVal.toFixed(1);
                    labelText += ("vonMises: " + maxVal + " MPa");
                }
                else {
                    labelText += (scalerName + ": " + maxVal);
                }

                let point = new cee.Vec3(pos[0], pos[1], pos[2]);

                const box = this._remoteModel.getBoundingBox();
                const sub = cee.Vec3.sub(box.maximum, box.minimum);
                const dia = sub.getLength();
                const center = cee.Vec3.add(box.minimum, cee.Vec3.scale(sub, 0.5));
                let vect = cee.Vec3.sub(point, center);
                vect = vect.getNormalized();
                const offset = cee.Vec3.add(point, cee.Vec3.scale(vect, dia / 10));
                labelsPart.addWithOffsetPosition(labelText, point, offset);
            });
        }
    }
}

// Helper to decode URI params
function getURLParameter(name) {
    return decodeURIComponent((new RegExp('[?|&]' + name + '=' + '([^&;]+?)(&|#|;|$)').exec(location.search) || [null, ''])[1].replace(/\+/g, '%20')) || null;
}