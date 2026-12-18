import sys
import bcrypt

mode, email = sys.argv[1:]
password = sys.stdin.buffer.read()
if mode not in ("create", "password"):
    sys.exit("Mode must be create or password")
if not (8 <= len(password) <= 72):
    sys.exit("Password must contain 8-72 UTF-8 bytes")
if len(email) > 150 or "@" not in email:
    sys.exit("A valid email is required")
def sql_string(value):
    return "CONVERT(0x" + value.encode().hex() + " USING utf8mb4)"
mail = sql_string(email.strip().lower())
hashed = sql_string(bcrypt.hashpw(password, bcrypt.gensalt(rounds=12)).decode())
if mode == "create":
    print(f"""INSERT INTO users
(full_name,email,password_hash,role,status,email_verified,security_stamp,created_at,updated_at)
VALUES ('admin',{mail},{hashed},'ADMIN','ACTIVE',1,UUID(),NOW(6),NOW(6));""")
else:
    print(f"""UPDATE users SET password_hash={hashed}, security_stamp=UUID(), updated_at=NOW(6)
WHERE email={mail} AND role='ADMIN';""")
print("SELECT ROW_COUNT() AS changed_rows;")
print(f"SELECT email,role,status FROM users WHERE email={mail} AND role='ADMIN';")