
# Polyglot AI – Database Schema Design

## 1. Database Technology

The project uses SQLite as its relational database and SQLAlchemy 2.0 as the ORM.

## 2. Database Tables

### Users
Stores registered user information and authentication details.

### Learning Activities
Stores translation, vocabulary, grammar, and reading activities, including user input and AI-generated output.

### Documents
Stores uploaded document metadata and extracted text. Original files are stored separately in backend storage.

### Conversation Sessions
Stores information about individual language-practice and interview-practice sessions.

### Conversation Messages
Stores user and AI messages belonging to a conversation session.

## 3. Relationships

- One user can have multiple learning activities.
- One user can upload multiple documents.
- One user can create multiple conversation sessions.
- One conversation session can contain multiple messages.

## 4. Data Integrity

- Each table uses an integer primary key.
- Foreign keys connect related records.
- Usernames and email addresses must be unique.
- Passwords must be stored as secure hashes.
- Required fields must not accept null values.

## 5. Future Extensions

Quiz questions, quiz attempts, and performance tracking can be added if required by the final application.
