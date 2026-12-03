CREATE DATABASE IF NOT EXISTS studygraph
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE studygraph;


-- =====================================================
-- USERS
-- =====================================================

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    failed_attempts INT NOT NULL DEFAULT 0,
    locked_until DATETIME DEFAULT NULL,
    consecutive_failed_attempts INT NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_failed_attempts
        CHECK (failed_attempts >= 0),

    CONSTRAINT chk_consecutive_failed_attempts
        CHECK (consecutive_failed_attempts >= 0)

) ENGINE=InnoDB;


-- =====================================================
-- UNVERIFIED USERS
-- =====================================================

CREATE TABLE unverified_users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    verification_token VARCHAR(255) NOT NULL UNIQUE,

    expires_at DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL 1 HOUR),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP

) ENGINE=InnoDB;


-- =====================================================
-- SUBJECTS
-- =====================================================

CREATE TABLE subjects (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    name VARCHAR(100) NOT NULL,
    description TEXT NULL,

    color CHAR(7) NOT NULL DEFAULT '#6366F1',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    icon VARCHAR(255) NULL DEFAULT 'bi-calculator',

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_subject_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT uq_subject_user_name
        UNIQUE (user_id, name),

    -- Required for composite foreign keys
    CONSTRAINT uq_subject_id_user
        UNIQUE (id, user_id)

) ENGINE=InnoDB;


-- =====================================================
-- NOTES
-- =====================================================

CREATE TABLE notes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    subject_id INT UNSIGNED NOT NULL,

    title VARCHAR(255) NOT NULL,
    content LONGTEXT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_note_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Ensures that the subject belongs to the same user
    CONSTRAINT fk_note_subject_user
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Required for note connection ownership
    CONSTRAINT uq_note_id_user
        UNIQUE (id, user_id)

) ENGINE=InnoDB;


-- =====================================================
-- MATERIALS
-- =====================================================

CREATE TABLE materials (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    subject_id INT UNSIGNED NOT NULL,

    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL UNIQUE,

    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,

    file_size BIGINT UNSIGNED NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_material_subject_user
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_material_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB;


-- =====================================================
-- NOTE CONNECTIONS
-- =====================================================

CREATE TABLE note_connections (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    title VARCHAR(255) NOT NULL,
    short_description VARCHAR(500) NULL,

    source_note_id INT UNSIGNED NOT NULL,
    target_note_id VARCHAR(255) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_connection_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Both notes must belong to the same user
    CONSTRAINT fk_connection_source
        FOREIGN KEY (source_note_id, user_id)
        REFERENCES notes(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Prevent duplicate connections
    CONSTRAINT uq_note_connection
        UNIQUE (source_note_id, target_note_id)


) ENGINE=InnoDB;


-- =====================================================
-- QUIZZES
-- =====================================================

CREATE TABLE quizzes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    subject_id INT UNSIGNED NOT NULL,

    note_id INT UNSIGNED DEFAULT NULL,

    title VARCHAR(255) NOT NULL,

    available_time INT UNSIGNED NOT NULL DEFAULT 0, -- in seconds

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_quiz_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Ensures the subject belongs to the quiz owner
    CONSTRAINT fk_quiz_subject_user
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Keep the quiz if its source note is deleted
    CONSTRAINT fk_quiz_note
        FOREIGN KEY (note_id)
        REFERENCES notes(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    -- Required for quiz attempt ownership
    CONSTRAINT uq_quiz_id_user
        UNIQUE (id, user_id)

) ENGINE=InnoDB;


-- =====================================================
-- QUIZ QUESTIONS
-- =====================================================

CREATE TABLE quiz_questions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    quiz_id INT UNSIGNED NOT NULL,

    question TEXT NOT NULL,

    answer_a TEXT NOT NULL,
    answer_b TEXT NOT NULL,
    answer_c TEXT NOT NULL,
    answer_d TEXT NOT NULL,

    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,

    explanation TEXT NULL,

    position SMALLINT UNSIGNED NOT NULL DEFAULT 1,

    CONSTRAINT fk_question_quiz
        FOREIGN KEY (quiz_id)
        REFERENCES quizzes(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Each question has a unique position within its quiz
    CONSTRAINT uq_question_position
        UNIQUE (quiz_id, position)

) ENGINE=InnoDB;


-- =====================================================
-- QUIZ ATTEMPTS
-- =====================================================

CREATE TABLE quiz_attempts (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    quiz_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,

    score SMALLINT UNSIGNED NOT NULL,
    total_questions SMALLINT UNSIGNED NOT NULL,

    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- The quiz must belong to the user taking it
    CONSTRAINT fk_attempt_quiz_user
        FOREIGN KEY (quiz_id, user_id)
        REFERENCES quizzes(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_attempt_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT chk_quiz_score
        CHECK (
            score <= total_questions
            AND total_questions > 0
        )

) ENGINE=InnoDB;


-- =====================================================
-- EXAMS
-- =====================================================

CREATE TABLE exams (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    subject_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,

    title VARCHAR(255) NOT NULL,

    date DATE NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_exam_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Ensures the subject belongs to the exam owner
    CONSTRAINT fk_exam_subject_user
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB;


-- =====================================================
-- FRIENDS
-- =====================================================

CREATE TABLE friends (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    friend_id INT UNSIGNED NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_friend_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_friend_friend
        FOREIGN KEY (friend_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- Prevent duplicate friendships and self-friendships
    CONSTRAINT uq_friendship
        UNIQUE (user_id, friend_id),

    CONSTRAINT chk_no_self_friendship
        CHECK (user_id != friend_id)

) ENGINE=InnoDB;

-- =====================================================
-- FRIENDS
-- =====================================================

CREATE TABLE token_use (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    tokens_used INT UNSIGNED NOT NULL DEFAULT 0,
    month_usage INT UNSIGNED NOT NULL DEFAULT 10000,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_token_use_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB;

-- =====================================================
-- SUBSCRIPTIONS
-- =====================================================

CREATE TABLE subscription (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    plan_name ENUM('free', 'pro', 'max', 'premium') NOT NULL DEFAULT 'free',
    monthly_limit INT UNSIGNED NOT NULL DEFAULT 10000,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_subscription_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB;

-- =====================================================
-- QUIZ BATTLES
-- =====================================================

CREATE TABLE quiz_battles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    challenger_id INT NOT NULL,
    opponent_id INT NOT NULL,
    quiz_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'declined', 'finished') DEFAULT 'pending',
    challenger_score INT DEFAULT NULL,
    opponent_score INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- RESET PASSWORD TOKENS
-- =====================================================

CREATE TABLE reset_password_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reset_password_tokens_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE study_materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    subject_id INT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_study_materials_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_study_materials_subject
        FOREIGN KEY (subject_id)
        REFERENCES subjects(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- ADDITIONAL INDEXES
-- =====================================================

-- Notes
CREATE INDEX idx_notes_user
ON notes(user_id);

CREATE INDEX idx_notes_subject
ON notes(subject_id);


-- Materials
CREATE INDEX idx_materials_subject
ON materials(subject_id, user_id);


-- Note connections
CREATE INDEX idx_connections_source
ON note_connections(source_note_id, user_id);

CREATE INDEX idx_connections_target
ON note_connections(target_note_id, user_id);


-- Quizzes
CREATE INDEX idx_quizzes_subject
ON quizzes(subject_id, user_id);

CREATE INDEX idx_quizzes_note
ON quizzes(note_id);


-- Quiz questions
CREATE INDEX idx_questions_quiz
ON quiz_questions(quiz_id);


-- Quiz attempts
CREATE INDEX idx_attempts_user_date
ON quiz_attempts(user_id, completed_at);

CREATE INDEX idx_attempts_quiz
ON quiz_attempts(quiz_id);


-- Exams
CREATE INDEX idx_exams_user_date
ON exams(user_id, date);

CREATE INDEX idx_exams_subject
ON exams(subject_id);

-- Friends
CREATE INDEX idx_friends_user
ON friends(user_id);

CREATE INDEX idx_friends_friend
ON friends(friend_id);