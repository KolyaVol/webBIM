# Browser BIM Platform - Master Specification

## Vision

Build a browser-based BIM (Building Information Modeling) platform similar to a lightweight Revit.

The system must be object-based rather than mesh-based.

Every element in the project is a BIM object with:

* Geometry
* Properties
* Relationships
* Materials
* Metadata
* Calculation rules

The platform must support architecture, interiors, plumbing, electrical systems, material takeoffs, and future terrain modeling.

The system must be modular and extensible.

---

# Technology Stack

Frontend

* React
* TypeScript
* React Three Fiber
* Three.js
* Zustand
* React Query
* Tailwind

Backend

* NestJS
* PostgreSQL
* Redis

Future

* OpenCascade integration
* IFC import/export
* Collaborative editing
* Version control

---

# Core Principles

## Rule 1

Meshes are generated from object data.

Never store meshes as source of truth.

Correct flow:

Object Data
→ Geometry Generator
→ Three.js Mesh

## Rule 2

Every BIM object must be serializable.

Projects must be stored entirely as JSON data.

## Rule 3

All systems communicate through the object model.

Walls, doors, pipes, electrical devices, materials, terrain, furniture, and custom assets all use the same architecture.

---

# Project Structure

Project

* Levels
* Object Tree
* Catalog References
* Materials
* Systems
* Settings

Level

* Elevation
* Objects

Object

* Geometry
* Properties
* Materials
* Relationships

---

# BIM Object Architecture

Base Object

Properties

* id
* type
* name
* category
* geometry
* materialIds
* metadata
* relationships

Categories

* Wall
* Window
* Door
* Floor
* Ceiling
* Roof
* Stair
* Column
* Beam
* Furniture
* Interior
* Pipe
* PipeFitting
* Valve
* Pump
* ElectricalCable
* ElectricalPanel
* Switch
* LightFixture
* Terrain

Every category extends the base object.

---

# Parametric Object System

Users must be able to create custom object types.

Example:

Window Family

Parameters

* width
* height
* frameThickness
* openingDirection

Instances inherit parameters and allow overrides.

Objects generate geometry dynamically from parameters.

Changing parameters regenerates geometry automatically.

---

# Geometry Engine

Responsibilities

* Generate walls
* Generate floors
* Generate roofs
* Generate openings
* Generate pipe geometry
* Generate electrical geometry
* Generate custom parametric objects

Requirements

* Real-time updates
* Efficient regeneration
* Object snapping support

---

# Editor Features

Viewport

* Orbit controls
* Fly controls
* Orthographic mode
* Perspective mode

Selection

* Single selection
* Multi-selection
* Rectangle selection

Transform

* Move
* Rotate
* Scale

Snapping

* Grid snapping
* Vertex snapping
* Edge snapping
* Surface snapping
* Wall intersection snapping

Measurements

* Distance
* Area
* Volume
* Angle

---

# Wall System

Wall Properties

* Height
* Thickness
* Material
* Structural
* Fire rating
* Acoustic rating

Features

* Join walls
* Split walls
* Openings
* Wall intersections
* Wall layers

---

# Floor System

Properties

* Thickness
* Material Layers
* Load Capacity

Calculations

* Area
* Material Quantities
* Cost

---

# Roof System

Properties

* Slope
* Material Layers
* Structure

Features

* Multi-slope roofs
* Roof openings

---

# Material System

Material

Properties

* Density
* Cost
* Thermal Conductivity
* Fire Rating
* Color
* Texture

Material Catalog

* Concrete
* Brick
* Wood
* Steel
* Glass
* Insulation

Users can create custom materials.

---

# Catalog System

Catalogs must be external and importable.

Supported Catalog Types

* Materials
* Furniture
* Plumbing
* Electrical
* Structural

Catalog Item

* Properties
* Geometry Template
* Cost Data
* Manufacturer Data

Users can upload custom catalogs.

---

# Plumbing System

Network-Based Architecture

Objects

* Pipe
* Tee
* Elbow
* Valve
* Pump
* Tank

Calculations

* Pipe Length
* Fitting Count
* Material Quantities
* Cost Estimates

Future

* Flow Calculations
* Pressure Loss

---

# Electrical System

Objects

* Panel
* Circuit
* Cable
* Switch
* Outlet
* Light

Calculations

* Cable Length
* Connected Load
* Circuit Load
* Estimated Consumption

Future

* Voltage Drop
* Breaker Selection

---

# Quantity Takeoff Engine

Automatic calculations

Walls

* Area
* Volume

Floors

* Area
* Volume

Materials

* Quantities
* Weight

Systems

* Pipe Length
* Cable Length
* Fitting Counts

Reports

* XLSX
* PDF
* JSON

---

# Project Database

Store

* Projects
* Revisions
* Object Definitions
* Catalogs
* Materials

Requirements

* Autosave
* Version History
* Undo/Redo

---

# Performance Requirements

Target

100,000+ BIM Objects

Strategies

* Instancing
* LOD
* Geometry Caching
* Chunked Loading
* Lazy Catalog Loading

---

# Phase 1 MVP

* Project system
* Wall tool
* Floor tool
* Window tool
* Door tool
* Materials
* Object properties panel
* Save/load projects

---

# Phase 2

* Roofs
* Custom object families
* Catalog system
* Quantity calculations

---

# Phase 3

* Plumbing system
* Electrical system
* Reports

---

# Phase 4

* IFC import/export
* Collaboration
* Versioning
* Permissions

---

# Phase 5

* Terrain editor
* Excavation calculations
* Site planning

---

# Long-Term Goal

A browser-native BIM platform that combines architectural modeling, material management, plumbing, electrical systems, quantity takeoffs, and custom parametric object creation inside a unified object-based architecture.
