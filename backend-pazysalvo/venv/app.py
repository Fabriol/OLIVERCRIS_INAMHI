from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import bcrypt
import jwt
import datetime
import os
import json
from functools import wraps
from werkzeug.utils import secure_filename
from flask import send_from_directory

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'clave_secreta_institucional_inamhi_2026'

UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root', # Asegúrate de que coincida con tu MySQL local (pusiste 'root' antes, cámbialo si es necesario)
    'database': 'prueba_ina'
}

def get_db_connection():
    return mysql.connector.connect(**db_config)

def registrar_log(id_usuario, accion, detalles):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO auditoria_logs (id_usuario_ejecutor, accion, detalles) VALUES (%s, %s, %s)",
            (id_usuario, accion, detalles)
        )
        conn.commit()
        cursor.close()
        conn.close()
    except:
        pass # Evita que un error en el log tumbe el sistema principal

def token_requerido(f):
    @wraps(f)
    def decorado(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1]
        if not token:
            return jsonify({'error': 'Token requerido'}), 401
        try:
            usuario_actual = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        except:
            return jsonify({'error': 'Token inválido o expirado'}), 401
        return f(usuario_actual, *args, **kwargs)
    return decorado

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    cedula = str(data.get('cedula', '')).strip()
    password = str(data.get('password', '')).strip()

    if not cedula or not password:
        return jsonify({'error': 'Cédula y contraseña son obligatorias'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM usuarios WHERE cedula = %s", (cedula,))
    usuario = cursor.fetchone()
    cursor.close()
    conn.close()

    if not usuario:
        return jsonify({'error': 'Usuario no registrado en el sistema'}), 401

    if usuario['estado'] == 'INHABILITADO':
        return jsonify({'error': 'Usuario inhabilitado. El proceso ha finalizado.'}), 403

    # VALIDACIÓN UNIVERSAL: Para cualquier usuario en la Base de Datos
    password_valida = False
    db_password = str(usuario['password'])
    
    # 1. Compara si está en texto plano
    if password == db_password:
        password_valida = True
    else:
        # 2. Compara si está encriptada con Bcrypt (Usuarios nuevos)
        try:
            if bcrypt.checkpw(password.encode('utf-8'), db_password.encode('utf-8')):
                password_valida = True
        except:
            password_valida = False

    if password_valida:
        token = jwt.encode({
            'cedula': usuario['cedula'],
            'rol': usuario['rol'],
            'nombres': usuario['nombres'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=8)
        }, app.config['SECRET_KEY'], algorithm='HS256')

        registrar_log(usuario['cedula'], 'INICIO SESIÓN', 'El usuario ingresó al sistema')

        return jsonify({
            'token': token,
            'usuario': {
                'cedula': usuario['cedula'],
                'nombres': usuario['nombres'],
                'apellidos': usuario.get('apellidos', ''),
                'rol': usuario['rol'],
                'area': usuario.get('area', '')
            }
        }), 200
    else:
        return jsonify({'error': 'Contraseña incorrecta'}), 401

@app.route('/api/solicitudes', methods=['POST'])
@token_requerido
def crear_solicitud(usuario_actual):
    data = request.get_json()
    cedula = data.get('cedula')
    nombres = data.get('nombres')
    apellidos = data.get('apellidos')
    correo = data.get('correo')
    area = data.get('area')
    cargo = data.get('cargo')
    
    if not cedula or len(cedula) != 10 or not cedula.isdigit():
        return jsonify({'error': 'La cédula debe contener exactamente 10 números'}), 400
    if not nombres or not apellidos or not correo or not area or not cargo:
        return jsonify({'error': 'Todos los campos son obligatorios'}), 400
    if "@" not in correo or "." not in correo:
        return jsonify({'error': 'Formato de correo electrónico inválido'}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT cedula FROM usuarios WHERE cedula = %s", (cedula,))
    usuario = cursor.fetchone()
    
    if not usuario:
        # La contraseña por defecto es la misma cédula
        password_hash = bcrypt.hashpw(cedula.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        cursor.execute("""
            INSERT INTO usuarios (cedula, nombres, apellidos, correo, area, cargo, rol, password)
            VALUES (%s, %s, %s, %s, %s, %s, 'EX_FUNCIONARIO', %s)
        """, (cedula, nombres, apellidos, correo, area, cargo, password_hash))
        conn.commit()
        id_exfuncionario = cedula
    else:
        id_exfuncionario = usuario['cedula']
        
    cursor.execute("SELECT id FROM solicitudes WHERE id_exfuncionario_cedula = %s AND estado != 'APROBADO'", (id_exfuncionario,))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return jsonify({'error': 'Ya existe una solicitud en proceso para esta cédula'}), 400
        
    cursor.execute("INSERT INTO solicitudes (id_exfuncionario_cedula, estado) VALUES (%s, 'PENDIENTE')", (id_exfuncionario,))
    id_sol = cursor.lastrowid
    conn.commit()
    cursor.close()
    conn.close()
    
    registrar_log(usuario_actual['cedula'], 'CREAR SOLICITUD', f'Solicitud #{id_sol} generada para la cédula {cedula}')
    return jsonify({'mensaje': 'Solicitud generada y ex funcionario registrado con éxito'}), 201

@app.route('/api/solicitudes', methods=['GET'])
@token_requerido
def obtener_solicitudes(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.id, u.cedula, u.nombres, u.apellidos, u.area, u.cargo, s.estado, s.fecha_creacion
        FROM solicitudes s
        JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
        ORDER BY s.fecha_creacion DESC
    """)
    solicitudes = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(solicitudes), 200

@app.route('/api/solicitudes/<cedula>', methods=['GET'])
@token_requerido
def obtener_solicitud_cedula(usuario_actual, cedula):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.*, u.cedula, u.nombres, u.apellidos, u.correo, u.area, u.cargo, u.rol 
        FROM solicitudes s
        JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
        WHERE u.cedula = %s
        ORDER BY s.fecha_creacion DESC LIMIT 1
    """, (cedula,))
    solicitud = cursor.fetchone()
    cursor.close()
    conn.close()
    
    if not solicitud:
        return jsonify({'error': 'No se encontró solicitud para esta cédula'}), 404
    return jsonify(solicitud), 200

@app.route('/api/solicitudes/exfuncionario', methods=['PUT'])
@token_requerido
def actualizar_datos_exfuncionario(usuario_actual):
    data = request.get_json()
    cedula = data.get('cedula')
    datos_json = data.get('formulario')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT cedula FROM usuarios WHERE cedula = %s", (cedula,))
    usuario = cursor.fetchone()
    
    if not usuario:
        cursor.close()
        conn.close()
        return jsonify({'error': 'Usuario no encontrado'}), 404
        
    cursor.execute("""
        UPDATE solicitudes 
        SET datos_json = %s, estado = 'EN_REVISION'
        WHERE id_exfuncionario_cedula = %s AND estado = 'PENDIENTE'
    """, (json.dumps(datos_json), usuario['cedula']))
    conn.commit()
    cursor.close()
    conn.close()
    
    registrar_log(usuario_actual['cedula'], 'ACTUALIZAR DATOS', 'El ex funcionario completó su información obligatoria')
    return jsonify({'mensaje': 'Datos guardados y enviados a las áreas correctamente'}), 200

@app.route('/api/solicitudes/areas', methods=['GET'])
@token_requerido
def obtener_solicitudes_areas(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.id, u.cedula, u.nombres, u.apellidos, u.area, u.cargo, s.estado, s.datos_json, s.fecha_creacion
        FROM solicitudes s
        JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
        WHERE s.estado = 'EN_REVISION'
        ORDER BY s.fecha_creacion ASC
    """)
    solicitudes = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(solicitudes), 200

@app.route('/api/solicitudes/areas', methods=['PUT'])
@token_requerido
def actualizar_datos_area(usuario_actual):
    data = request.get_json()
    id_solicitud = data.get('id_solicitud')
    datos_area = data.get('datos_area')
    area_rol = data.get('area_rol')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT datos_json FROM solicitudes WHERE id = %s", (id_solicitud,))
    solicitud = cursor.fetchone()

    if not solicitud:
        cursor.close()
        conn.close()
        return jsonify({'error': 'Solicitud no encontrada'}), 404

    datos_actuales = json.loads(solicitud['datos_json']) if solicitud['datos_json'] else {}
    for key, value in datos_area.items():
        datos_actuales[key] = value

    if 'estadoAreas' not in datos_actuales:
        datos_actuales['estadoAreas'] = {
            'ups': 'PENDIENTE', 'tics': 'PENDIENTE', 'financiero': 'PENDIENTE',
            'administrativo': 'PENDIENTE', 'seguridad': 'PENDIENTE', 'recursos_humanos': 'PENDIENTE'
        }

    if area_rol == 'AREA_TIC': datos_actuales['estadoAreas']['tics'] = 'COMPLETADO'
    elif area_rol == 'AREA_FINANCIERA': datos_actuales['estadoAreas']['financiero'] = 'COMPLETADO'
    elif area_rol == 'AREA_DAF': datos_actuales['estadoAreas']['administrativo'] = 'COMPLETADO'
    elif area_rol == 'AREA_SEGURIDAD': datos_actuales['estadoAreas']['seguridad'] = 'COMPLETADO'
    elif area_rol == 'AREA_UPS': datos_actuales['estadoAreas']['ups'] = 'COMPLETADO'

    cursor.execute("UPDATE solicitudes SET datos_json = %s WHERE id = %s", (json.dumps(datos_actuales), id_solicitud))
    conn.commit()
    cursor.close()
    conn.close()

    registrar_log(usuario_actual['cedula'], 'VALIDACIÓN ÁREA', f'Se validó la información correspondiente a la solicitud #{id_solicitud}')
    return jsonify({'mensaje': 'Validación de área registrada correctamente'}), 200

@app.route('/api/solicitudes/subir-firmado', methods=['POST'])
@token_requerido
def subir_firmado(usuario_actual):
    if 'archivo' not in request.files:
        return jsonify({'error': 'No se envió ningún archivo'}), 400
    
    archivo = request.files['archivo']
    cedula = request.form.get('cedula')
    
    if archivo.filename == '':
        return jsonify({'error': 'Archivo no seleccionado'}), 400
        
    if archivo and archivo.filename.endswith('.pdf'):
        filename = secure_filename(f"firmado_{cedula}.pdf")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        archivo.save(filepath)
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            UPDATE solicitudes s
            JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
            SET s.documento_firmado_url = %s, s.estado = 'APROBADO'
            WHERE u.cedula = %s
        """, (filepath, cedula))
        conn.commit()
        cursor.close()
        conn.close()
        
        registrar_log(usuario_actual['cedula'], 'SUBIR DOCUMENTO', 'El usuario subió el PDF firmado electrónicamente')
        return jsonify({'mensaje': 'Documento firmado subido con éxito'}), 200
    return jsonify({'error': 'Solo se permiten archivos PDF'}), 400

@app.route('/api/solicitudes/cierre', methods=['GET'])
@token_requerido
def obtener_solicitudes_cierre(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.*, u.cedula, u.nombres, u.apellidos, u.area, u.cargo 
        FROM solicitudes s
        JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
        WHERE s.estado IN ('EN_REVISION', 'APROBADO', 'NEGADO')
    """)
    solicitudes = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(solicitudes), 200

@app.route('/api/solicitudes/cierre', methods=['PUT'])
@token_requerido
def finalizar_proceso(usuario_actual):
    data = request.get_json()
    id_solicitud = data.get('id_solicitud')
    id_exfuncionario_cedula = data.get('id_exfuncionario')
    datos_rrhh = data.get('datos_rrhh')
    estado_final = data.get('estado_final')
    observacion = data.get('observacion', '')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT datos_json FROM solicitudes WHERE id = %s", (id_solicitud,))
    solicitud = cursor.fetchone()

    datos_actuales = json.loads(solicitud['datos_json']) if solicitud['datos_json'] else {}
    for key, value in datos_rrhh.items():
        datos_actuales[key] = value

    if estado_final == 'APROBADO':
        cursor.execute("UPDATE usuarios SET estado = 'INHABILITADO' WHERE cedula = %s", (id_exfuncionario_cedula,))

    cursor.execute("""
        UPDATE solicitudes 
        SET datos_json = %s, estado = %s, observacion_rechazo = %s
        WHERE id = %s
    """, (json.dumps(datos_actuales), estado_final, observacion, id_solicitud))
    conn.commit()
    cursor.close()
    conn.close()

    registrar_log(usuario_actual['cedula'], 'CIERRE PROCESO', f'Trámite #{id_solicitud} concluido con estado: {estado_final}')
    return jsonify({'mensaje': f'Proceso cerrado y {estado_final} exitosamente'}), 200

@app.route('/api/admin/usuarios', methods=['GET'])
@token_requerido
def obtener_usuarios(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT cedula, nombres, apellidos, correo, telefono, area, cargo, rol, estado FROM usuarios WHERE rol != 'EX_FUNCIONARIO'")
    usuarios = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(usuarios), 200

@app.route('/api/admin/usuarios', methods=['POST'])
@token_requerido
def crear_usuario_admin(usuario_actual):
    data = request.get_json()
    cedula = data.get('cedula')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT cedula FROM usuarios WHERE cedula = %s", (cedula,))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return jsonify({'error': 'La cédula ya está registrada'}), 400

    password_hash = bcrypt.hashpw(cedula.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    cursor.execute("""
        INSERT INTO usuarios (cedula, nombres, apellidos, correo, telefono, area, cargo, rol, password, estado)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'ACTIVO')
    """, (cedula, data.get('nombres'), data.get('apellidos'), data.get('correo'), data.get('telefono'), data.get('area'), data.get('cargo'), data.get('rol'), password_hash))
    conn.commit()
    cursor.close()
    conn.close()
    
    registrar_log(usuario_actual['cedula'], 'CREAR USUARIO', f'Creó al usuario con cédula {cedula}')
    return jsonify({'mensaje': 'Usuario creado con éxito'}), 201

@app.route('/api/admin/usuarios/<string:cedula_usuario>', methods=['PUT'])
@token_requerido
def actualizar_usuario(usuario_actual, cedula_usuario):
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE usuarios 
        SET nombres=%s, apellidos=%s, correo=%s, telefono=%s, area=%s, cargo=%s, rol=%s, estado=%s
        WHERE cedula=%s
    """, (data.get('nombres'), data.get('apellidos'), data.get('correo'), data.get('telefono'), data.get('area'), data.get('cargo'), data.get('rol'), data.get('estado'), cedula_usuario))
    conn.commit()
    cursor.close()
    conn.close()
    
    registrar_log(usuario_actual['cedula'], 'EDITAR USUARIO', f'Modificó información del usuario con cédula {cedula_usuario}')
    return jsonify({'mensaje': 'Usuario actualizado'}), 200

@app.route('/api/admin/usuarios/<string:cedula_usuario>', methods=['DELETE'])
@token_requerido
def eliminar_usuario(usuario_actual, cedula_usuario):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM usuarios WHERE cedula = %s", (cedula_usuario,))
        conn.commit()
        cursor.close()
        conn.close()
        registrar_log(usuario_actual['cedula'], 'ELIMINAR USUARIO', f'Eliminó físicamente al usuario con cédula {cedula_usuario}')
        return jsonify({'mensaje': 'Usuario eliminado del sistema'}), 200
    except Exception as e:
        cursor.close()
        conn.close()
        return jsonify({'error': 'No se puede eliminar porque el usuario tiene registros o historial asociado. Se recomienda Inhabilitarlo.'}), 400

@app.route('/api/admin/auditoria', methods=['GET'])
@token_requerido
def obtener_auditoria(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.id as id_solicitud, u.cedula, CONCAT(u.nombres, ' ', u.apellidos) as exfuncionario, u.area,
        s.estado as estado_proceso, s.fecha_creacion, s.datos_json
        FROM solicitudes s
        JOIN usuarios u ON s.id_exfuncionario_cedula = u.cedula
        ORDER BY s.fecha_creacion DESC
    """)
    auditoria = cursor.fetchall()
    cursor.close()
    conn.close()
    
    for row in auditoria:
        if row['datos_json']:
            row['datos_extra'] = json.loads(row['datos_json'])
        else:
            row['datos_extra'] = {}
        del row['datos_json']

    return jsonify(auditoria), 200

@app.route('/api/admin/logs', methods=['GET'])
@token_requerido
def obtener_logs(usuario_actual):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT l.id, u.nombres, u.apellidos, u.rol, l.accion, l.detalles, l.fecha
        FROM auditoria_logs l
        JOIN usuarios u ON l.id_usuario_ejecutor = u.cedula
        ORDER BY l.fecha DESC
    """)
    logs = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(logs), 200

@app.route('/uploads/<path:filename>')
def custom_static_files(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)