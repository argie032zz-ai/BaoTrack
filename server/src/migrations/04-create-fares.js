export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("fares", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    route_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: "routes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    regular: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
    student: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
    senior: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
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

  await queryInterface.addIndex("fares", ["route_id"], {
    unique: true,
    name: "fares_route_unique",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("fares");
}