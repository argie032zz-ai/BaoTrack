export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("disputes", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    reported_by: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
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
    description: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    photo_url: {
      type: Sequelize.STRING(500),
      allowNull: true,
    },
    status: {
      type: Sequelize.ENUM(
        "pending",
        "resolved",
        "rejected"
      ),
      allowNull: false,
      defaultValue: "pending",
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

  await queryInterface.addIndex("disputes", ["reported_by"], {
    name: "disputes_reported_by_index",
  });

  await queryInterface.addIndex("disputes", ["route_id"], {
    name: "disputes_route_index",
  });

  await queryInterface.addIndex("disputes", ["status"], {
    name: "disputes_status_index",
  });

  await queryInterface.addIndex("disputes", ["created_at"], {
    name: "disputes_created_at_index",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("disputes");
}