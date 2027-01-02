"""Taller de modelos de la Academia Trazaluz.
Con el mismo modelo se hacen dos cosas: la malla liviana que usa el juego (exportar)
y las imagenes de presentacion (fotografiar). Se corre con Python y el paquete bpy."""
import bpy, bmesh, math, gzip, json, os, random
import numpy as np
from mathutils import Vector as V3, Matrix, Euler
from mathutils.bvhtree import BVHTree
S, C, PI = math.sin, math.cos, math.pi
rad = math.radians

def limpiar(): bpy.ops.wm.read_factory_settings(use_empty=True)
def rgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return (*[x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c], 1)
def osc(h, k): return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(h[i:i+2], 16)*k))) for i in (1, 3, 5))
def junto(o, padre):
    if padre is not None: o.parent = padre
    return o
def enlazar(o): bpy.context.scene.collection.objects.link(o); return o

# ---------- Colores ----------
# Cada material son cuatro tonos pintados: bajo, medio, alto y hueco. Luego: emite, brillo, filo.
def tono(medio, bajo=None, alto=None, hueco=None, emite=0, brillo=.15, filo=.5):
    return dict(bajo=bajo or osc(medio, .62), medio=medio, alto=alto or osc(medio, 1.22), hueco=hueco or osc(medio, .36), emite=emite, brillo=brillo, filo=filo)
def material(n, t):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; B = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); se = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], se.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .02; e[0].color = rgb(t['bajo']); e[1].position = .98; e[1].color = rgb(t['alto']); q = e.new(.52); q.color = rgb(t['medio']); L.new(se.outputs[2], cr.inputs[0])
    ge = N.new('ShaderNodeNewGeometry')
    def mapa(sal, a, b, c): f = N.new('ShaderNodeMapRange'); f.inputs[1].default_value = a; f.inputs[2].default_value = b; f.inputs[4].default_value = c; L.new(sal, f.inputs[0]); return f.outputs[0]
    def mezcla(f, a, color, modo='MIX'): x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = modo; L.new(f, x.inputs[0]); L.new(a, x.inputs[6]); x.inputs[7].default_value = rgb(color); return x.outputs[2]
    c = mezcla(mapa(ge.outputs['Pointiness'], .515, .60, t['filo']), cr.outputs[0], t['alto'], 'SCREEN')
    c = mezcla(mapa(ge.outputs['Pointiness'], .49, .40, .75), c, t['hueco'])
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 6; ao.inputs['Distance'].default_value = .22
    c = mezcla(mapa(ao.outputs['AO'], .75, .10, .70), c, t['hueco'])
    L.new(c, B.inputs['Base Color']); B.inputs['Roughness'].default_value = .62-.42*t['brillo']; B.inputs['Specular IOR Level'].default_value = .18+.5*t['brillo']
    if t['emite']: L.new(cr.outputs[0], B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value = t['emite']*3
    return m

# ---------- Modelo con huesos ----------
class Modelo:
    def __init__(s, nombre, tonos):
        s.nombre = nombre; s.tonos = tonos; s.M = {n: material(n, t) for n, t in tonos.items()}; s.ids = {n: i for i, n in enumerate(tonos)}
        s.huesos = {}; s.orden = []; s.raiz = s.hueso('raiz', (0, 0, 0))
    def hueso(s, n, p, padre=None, esc=(1, 1, 1)):
        v = enlazar(bpy.data.objects.new(n, None)); v.location = p; v.scale = esc; v['hueso'] = n
        if padre: v.parent = s.huesos[padre]
        s.huesos[n] = v; s.orden.append(n); return v
    def H(s, h): return s.huesos[h] if isinstance(h, str) else h
    # --- formas ---
    def masa(s, partes, mat, h, vox=.02, suave=6, f=.5, imp=1):
        bm = bmesh.new()
        for q in partes:
            if q[0] == 'e': esfera_bm(bm, q[1], q[2], q[3] if len(q) > 3 else None)
            else:
                for a, b, ra, rb in zip(q[1], q[1][1:], q[2], q[2][1:]): casco_bm(bm, a, ra, b, rb)
        me = bpy.data.meshes.new('masa'); bm.to_mesh(me); bm.free(); o = enlazar(bpy.data.objects.new('masa', me)); me.materials.append(s.M[mat])
        a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = vox; a.use_smooth_shade = True
        if suave: b = o.modifiers.new('s', 'SMOOTH'); b.factor = f; b.iterations = suave
        o['imp'] = imp; return junto(o, s.H(h))
    def bola(s, p, r, mat, h, rot=(0, 0, 0), sub=3, imp=1):
        rr = r if isinstance(r, tuple) else (r,)*3; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); me = bpy.data.meshes.new('bola'); bm.to_mesh(me); bm.free(); lisa(me)
        o = enlazar(bpy.data.objects.new('bola', me)); me.materials.append(s.M[mat]); o.scale = rr; o.location = p; o.rotation_euler = rot; o['imp'] = imp; return junto(o, s.H(h))
    def tubo(s, pts, r, mat, h, cic=False, lados=12, imp=1):
        n = len(pts); rs = r if isinstance(r, list) else [r]*n; c = bpy.data.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = max(1, lados//4); c.use_fill_caps = True; c.resolution_u = 3
        q = c.splines.new('NURBS'); q.points.add(n-1); q.use_endpoint_u = True; q.order_u = 4; q.use_cyclic_u = cic
        for a, p, w in zip(q.points, pts, rs): a.co = (*p, 1); a.radius = w
        o = enlazar(bpy.data.objects.new('tubo', c)); c.materials.append(s.M[mat]); o['imp'] = imp; return junto(o, s.H(h))
    def aro(s, c, R, g, mat, h, rot=(0, 0, 0), ry=None, n=40, alto=1, imp=1):
        o = s.tubo([(R*C(a), (ry or R)*S(a), 0) for a in [2*PI*i/n for i in range(n)]], g, mat, h, True, imp=imp); o.location = c; o.rotation_euler = rot; o.scale = (1, 1, alto); return o
    def torno(s, perfil, mat, h, p=(0, 0, 0), rot=(0, 0, 0), n=40, esc=(1, 1, 1), imp=1, suave=True):
        "perfil: [(radio, z), ...] de abajo a arriba, girado alrededor de Z"
        V = []; F = []; k = len(perfil)
        for i in range(n):
            a = 2*PI*i/n; V += [(r*C(a), r*S(a), z) for r, z in perfil]
        for i in range(n):
            j = (i+1) % n
            for q in range(k-1): F.append((i*k+q, j*k+q, j*k+q+1, i*k+q+1))
        me = bpy.data.meshes.new('torno'); me.from_pydata(V, [], F); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.holes_fill(bm, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); lisa(me, suave)
        o = enlazar(bpy.data.objects.new('torno', me)); me.materials.append(s.M[mat]); o.location = p; o.rotation_euler = rot; o.scale = esc; o['imp'] = imp; o['duro'] = 1
        b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = rad(40); o.modifiers.new('w', 'WEIGHTED_NORMAL'); return junto(o, s.H(h))
    def bloque(s, p, t, mat, h, bis=.03, rot=(0, 0, 0), seg=3, imp=1, talla=None):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((*t, 1)))
        if talla: [setattr(v.co, 'x', v.co.x*talla) or setattr(v.co, 'y', v.co.y*talla) for v in bm.verts if v.co.z > 0]
        me = bpy.data.meshes.new('bloque'); bm.to_mesh(me); bm.free(); lisa(me); o = enlazar(bpy.data.objects.new('bloque', me)); me.materials.append(s.M[mat]); o.location = p; o.rotation_euler = rot; o['imp'] = imp; o['duro'] = 1
        b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = seg; o.modifiers.new('w', 'WEIGHTED_NORMAL'); return junto(o, s.H(h))
    def lamina(s, fn, nu, nv, mat, h, grosor=.03, cerrar=False, imp=1):
        "superficie fn(u,v) con grosor: telas, hojas, capas"
        cu = nu if cerrar else nu+1; V = [fn(i/nu, j/nv) for j in range(nv+1) for i in range(cu)]; V = [(x+2e-5*S(k*12.9), y+2e-5*S(k*7.3), z+2e-5*S(k*4.1)) for k, (x, y, z) in enumerate(V)];  # sin esto, las puntas que se cierran en un solo punto rompen el grosor
        F = [(j*cu+i, j*cu+(i+1) % cu, (j+1)*cu+(i+1) % cu, (j+1)*cu+i) for j in range(nv) for i in range(nu)]
        me = bpy.data.meshes.new('lamina'); me.from_pydata(V, [], F); lisa(me); o = enlazar(bpy.data.objects.new('lamina', me)); me.materials.append(s.M[mat]); o['imp'] = imp
        if grosor: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = grosor; q.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = grosor*.38; b.segments = 2; b.limit_method = 'ANGLE'
        return junto(o, s.H(h))
    def hoja(s, p, d, n, largo, ancho, mat, h, arco=.25, doblez=.22, grosor=.035, nervio=None, imp=1):
        d = V3(d).normalized(); n = V3(n); n = (n-d*n.dot(d)).normalized(); l = d.cross(n); p = V3(p)
        def f(u, v):
            a = u*2-1; w = ancho*.5*(S(PI*min(1, v**.80))**.80)*(1-.12*v); return tuple(p+d*(largo*v)+l*(a*w)+n*(-doblez*abs(a)**1.3*w+arco*largo*(v-v*v*1.35)))
        o = s.lamina(f, 10, 14, mat, h, grosor, imp=imp)
        if nervio: s.tubo([tuple(V3(f(.5, t))+n*grosor*.45) for t in (.04, .25, .5, .72, .90)], [grosor*q for q in (.62, .58, .5, .38, .12)], nervio, h, lados=8, imp=.5)
        return o
    def rizo(s, c, r, mat, h, mira=(0, -1, 0), giro=0, sentido=1, hondo=.16, vueltas=1.55, esc=(1, 1, 1), imp=1):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1)
        for v in bm.verts:
            th = math.acos(max(-1, min(1, v.co.z))); a = math.atan2(v.co.y, v.co.x); u = min(1, th/(PI*.62)); q = C(sentido*a+giro-2*PI*vueltas*u**.85); g = max(0, -q)**2.2; cae = min(1, u*3)*(1 if u < 1 else max(0, 1-(th-PI*.62)*3)); v.co *= 1-hondo*g*cae+.03*cae*max(0, q)
        me = bpy.data.meshes.new('rizo'); bm.to_mesh(me); bm.free(); lisa(me); o = enlazar(bpy.data.objects.new('rizo', me)); me.materials.append(s.M[mat]); o.scale = tuple(r*e for e in esc); o.location = c; o.rotation_euler = V3(mira).to_track_quat('Z', 'Y').to_euler(); o['imp'] = imp; return junto(o, s.H(h))
    def mechon(s, pts, rs, mat, h, vox=.014, imp=1): return s.masa([('c', pts, rs)], mat, h, vox, 3, imp=imp)

def lisa(me, si=True): me.polygons.foreach_set('use_smooth', [si]*len(me.polygons)); me.update()
def volcar(bm, b2): me = bpy.data.meshes.new('x'); b2.to_mesh(me); bm.from_mesh(me); b2.free(); bpy.data.meshes.remove(me)
def esfera_bm(bm, c, r, rot=None, sub=3):
    b2 = bmesh.new(); bmesh.ops.create_icosphere(b2, subdivisions=sub, radius=1); rr = r if isinstance(r, tuple) else (r,)*3
    b2.transform(Matrix.Translation(c) @ (Euler(rot).to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((*rr, 1))); volcar(bm, b2)
def casco_bm(bm, c0, r0, c1, r1, sub=3):
    b2 = bmesh.new(); esfera_bm(b2, c0, r0, None, sub); esfera_bm(b2, c1, r1, None, sub)
    h = bmesh.ops.convex_hull(b2, input=b2.verts); bmesh.ops.delete(b2, geom=list({g for g in h['geom_interior']+h['geom_unused'] if isinstance(g, bmesh.types.BMVert)}), context='VERTS'); volcar(bm, b2)
def curva(ps, n):
    P = [V3(p) for p in ps]; P = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out = []
    for i in range(n):
        t = i/(n-1)*(len(ps)-1); k = min(int(t), len(ps)-2); t -= k; a, b, c, d = P[k:k+4]; out.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return out

# ---------- Exportar al juego ----------
def suave01(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def exportar(mod, archivo, presupuesto, rayos=28, solo=None, estatico=False):
    """Escribe <archivo>.bin.gz: posiciones, normales, pintura (material, altura, hueco, filo) y hueso."""
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); piezas = []
    for o in [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE')]:
        h = o
        while h and 'hueso' not in h: h = h.parent
        if h is None or (solo and not solo(o)): continue
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, depsgraph=dg); a = sum(p.area for p in me.polygons)*abs(o.matrix_world.to_scale().x); piezas.append((o, me, h['hueso'], max(a, 1e-4)))
    peso = [p[3]**.62*p[0].get('imp', 1) for p in piezas]; tot = sum(peso); pos = []; nor = []; pin = []; hue = []; idx = []; base = 0; tris_total = 0
    for (o, me, h, a), w in zip(piezas, peso):
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); n0 = len(bm.faces); bm.free()
        zs = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', zs); zs = zs.reshape(-1, 3)[:, 2]; z0, z1 = float(zs.min()), float(zs.max())
        meta = max(28, int(presupuesto*w/tot))
        if n0 > meta:
            t = enlazar(bpy.data.objects.new('t', me)); d = t.modifiers.new('d', 'DECIMATE'); d.ratio = meta/n0; d.use_collapse_triangulate = True; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(t.evaluated_get(dg), depsgraph=dg); bpy.data.objects.remove(t)
        nv = len(me.vertices)
        if nv == 0: continue
        co = np.empty(nv*3, np.float64); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); alt = (co[:, 2]-z0)/max(1e-6, z1-z0)
        M = np.array(o.matrix_world); wc = co@M[:3, :3].T+M[:3, 3]; nl = len(me.loops); tri = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', tri); tri = tri.reshape(-1, 3)
        if np.linalg.det(M[:3, :3]) < 0: tri = tri[:, ::-1]
        # normales: suaves por area, o por esquina en piezas duras
        fn = np.cross(wc[tri[:, 1]]-wc[tri[:, 0]], wc[tri[:, 2]]-wc[tri[:, 0]])
        if o.get('duro'):
            cn = np.empty(nl*3, np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)@np.linalg.inv(M[:3, :3]); cn /= np.linalg.norm(cn, axis=1, keepdims=True)+1e-9
            clave = np.concatenate([tri.reshape(-1, 1), np.round(cn*24).astype(np.int32)], 1); u, pri, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); orig = tri.reshape(-1)[pri]; wc = wc[orig]; alt = alt[orig]; vn = cn[pri]; tri = inv.reshape(-1, 3)
        else:
            vn = np.zeros_like(wc); [np.add.at(vn, tri[:, k], fn) for k in range(3)]; vn /= np.linalg.norm(vn, axis=1, keepdims=True)+1e-12
        nv = len(wc); kur = np.zeros(nv); cta = np.zeros(nv)
        for a_, b_ in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)):
            e = wc[tri[:, b_]]-wc[tri[:, a_]]; l = np.linalg.norm(e, axis=1)+1e-6; np.add.at(kur, tri[:, a_], -2*np.einsum('ij,ij->i', vn[tri[:, a_]], e)/(l*l)); np.add.at(cta, tri[:, a_], 1)
        kur /= np.maximum(cta, 1); mid = mod.ids[o.active_material.name.split('.')[0]]
        pos.append(wc); nor.append(vn); pin.append(np.stack([np.full(nv, mid), alt*255, np.zeros(nv), kur], 1)); hue.append(np.full(nv, mod.orden.index(h))); idx.append(tri+base); base += nv; tris_total += len(tri)
    P = np.concatenate(pos); N = np.concatenate(nor); K = np.concatenate(pin); B = np.concatenate(hue); I = np.concatenate(idx)
    arbol = BVHTree.FromPolygons(P.tolist(), I.tolist()); rng = np.random.default_rng(3); z = np.sqrt(1-(np.arange(rayos)+.5)/rayos); ang = np.arange(rayos)*2.39996; r = np.sqrt(1-z*z); dirs = np.stack([r*np.cos(ang), r*np.sin(ang), z], 1); tap = np.zeros(len(P)); L = .30
    for i in range(len(P)):
        n = V3(N[i]); q = n.to_track_quat('Z', 'Y').to_matrix(); p = V3(P[i])+n*.006; t = 0
        for d in dirs:
            g = arbol.ray_cast(p, q@V3(d), L)
            if g[3] is not None: t += 1-g[3]/L*.7
        tap[i] = t/rayos
    filo = suave01(5, 24, K[:, 3]); hondo = suave01(.10, .62, tap)+.55*suave01(5, 26, -K[:, 3]); K[:, 2] = np.clip(hondo, 0, 1)*255; K[:, 3] = np.clip(filo*(1-tap), 0, 1)*255
    # Blender (x, y, z) -> juego (x, z, -y)
    P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1); N = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); esc = float(np.abs(P).max()); nv = len(P)
    huesos = []
    for n in mod.orden:
        b = mod.huesos[n]; l = b.location; huesos.append(dict(n=n, padre=mod.orden.index(b.parent['hueso']) if b.parent else -1, p=[round(l.x, 4), round(l.z, 4), round(-l.y, 4)], e=[round(x, 3) for x in (b.scale.x, b.scale.z, b.scale.y)]))
    cab = json.dumps(dict(v=nv, i=int(I.size), esc=esc, huesos=huesos, mats=list(mod.ids)), separators=(',', ':')).encode(); cab += b' '*((4-len(cab) % 4) % 4)
    largo = nv > 65535; partes = [np.array([0x5A5254, len(cab)], np.uint32).tobytes(), cab, np.round(P/esc*32767).astype(np.int16).tobytes()]
    partes.append(b'\0'*((4-sum(map(len, partes)) % 4) % 4)); partes += [np.concatenate([np.round(N*127).astype(np.int8), B.reshape(-1, 1).astype(np.int8)], 1).tobytes(), np.round(K).clip(0, 255).astype(np.uint8).tobytes(), I.astype(np.uint32 if largo else np.uint16).tobytes()]
    os.makedirs(os.path.dirname(archivo), exist_ok=True); datos = b''.join(partes)
    with open(archivo+'.bin.gz', 'wb') as f: f.write(gzip.compress(datos, 9, mtime=0))
    print(f'  {os.path.basename(archivo)}: {nv} vertices, {tris_total} triangulos, {os.path.getsize(archivo+".bin.gz")//1024} KB')

# ---------- Fotos ----------
def luz(n, p, obj, tam, e, col):
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.size = tam; l.color = col; o = enlazar(bpy.data.objects.new(n, l)); o.location = p; o.rotation_euler = (V3(obj)-V3(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def foto(arch, p, obj, lente, w, h, muestras=48, mundo=((.62, .70, 1), .55), look='None'):
    sc = bpy.context.scene; W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*mundo[0], 1); b.inputs[1].default_value = mundo[1]
    c = bpy.data.cameras.new('c'); c.lens = lente; o = enlazar(bpy.data.objects.new('c', c)); o.location = p; o.rotation_euler = (V3(obj)-V3(p)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.render.filepath = arch
    bpy.ops.render.render(write_still=True)
