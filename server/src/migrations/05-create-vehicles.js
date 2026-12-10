export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("vehicles", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    plate_number: {
      type: Sequelize.STRING(30),
      allowNull: false,
      unique: true,
    },
    driver_name: {
      type: Sequelize.STRING(150),
      allowNull: false,
    },
    toda_group_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    terminal_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "terminals",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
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

  await queryInterface.addIndex("vehicles", ["plate_number"], {
    unique: true,
    name: "vehicles_plate_number_unique",
  });

  await queryInterface.addIndex("vehicles", ["terminal_id"], {
    name: "vehicles_terminal_index",
  });

  await queryInterface.addIndex("vehicles", ["toda_group_id"], {
    name: "vehicles_toda_group_index",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("vehicles");
}