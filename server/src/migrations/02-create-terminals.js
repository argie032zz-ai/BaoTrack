export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("terminals", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: Sequelize.STRING(150),
      allowNull: false,
    },
    location: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    toda_group_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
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

  await queryInterface.addIndex("terminals", ["toda_group_id"], {
    name: "terminals_toda_group_index",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("terminals");
}