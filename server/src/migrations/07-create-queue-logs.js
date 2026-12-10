export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("queue_logs", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    route_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "routes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    terminal_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "terminals",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    passenger_count: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    unit_count: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    logged_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
  });

  await queryInterface.addIndex("queue_logs", ["route_id"], {
    name: "queue_logs_route_index",
  });

  await queryInterface.addIndex("queue_logs", ["terminal_id"], {
    name: "queue_logs_terminal_index",
  });

  await queryInterface.addIndex("queue_logs", ["logged_at"], {
    name: "queue_logs_logged_at_index",
  });

  await queryInterface.addIndex(
    "queue_logs",
    ["route_id", "terminal_id", "logged_at"],
    {
      name: "queue_logs_route_terminal_time_index",
    }
  );
}

export async function down(queryInterface) {
  await queryInterface.dropTable("queue_logs");
}