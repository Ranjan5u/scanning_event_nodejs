import pool from "../db.js";
import he from "he";
import XLSX from 'xlsx';

export const excel_export = async (req, res) => {
    try {
        // SQL Query to fetch all required data
        let query = `
        SELECT 
            company_details.company_id,
            company_details.company_name,
            company_details.company_address,
            company_details.pincode,
            company_details.city,
            company_details.state,
            company_details.username,
            company_details.password,
            company_details.establishment_year,
            company_details.enrollment_date,
            company_details.company_type,
            company_details.membership_no,
            company_details.membership_type,
            company_details.business_description,
            company_details.telephone1,
            company_details.telephone2,
            company_details.mobile1,
            company_details.mobile2,
            company_details.email1,
            company_details.email2,
            company_details.website,
            company_details.cin_no,
            company_details.pan_no,
            company_details.gst_no,
            company_details.expo_impo_no,
            company_details.udyog_msme_no,
            company_details.whatsapp,
            company_details.get_direction_link,
            company_details.status,
            GROUP_CONCAT(person_details.person_name ORDER BY person_details.person_name ASC) AS person_names,
            GROUP_CONCAT(person_details.designation ORDER BY person_details.person_name ASC) AS designations,
            GROUP_CONCAT(person_details.dob ORDER BY person_details.person_name ASC) AS all_dobs,
            GROUP_CONCAT(person_details.blood_group ORDER BY person_details.person_name ASC) AS ablood_groups,
            GROUP_CONCAT(person_details.gender ORDER BY person_details.person_name ASC) AS genders,
            GROUP_CONCAT(person_details.caste ORDER BY person_details.person_name ASC) AS castes,
            GROUP_CONCAT(person_details.marital_status ORDER BY person_details.person_name ASC) AS marital_statuses,
            GROUP_CONCAT(person_details.pan_no ORDER BY person_details.person_name ASC) AS pan_nos,
            GROUP_CONCAT(person_details.mobile_no ORDER BY person_details.person_name ASC) AS mobile_nos,
            GROUP_CONCAT(person_details.email ORDER BY person_details.person_name ASC) AS emails,
            GROUP_CONCAT(person_details.is_nominee ORDER BY person_details.person_name ASC) AS is_nominees,
            GROUP_CONCAT(person_details.food_preference ORDER BY person_details.person_name ASC) AS food_preferences
        FROM company_details
        LEFT JOIN person_details ON person_details.company_id = company_details.company_id
        GROUP BY company_details.company_id
        `;

        // Execute the query
        const [results] = await pool.query(query);

        // If no results, send a response
        if (results.length === 0) {
            return res.status(404).json({ message: 'No data found' });
        }

        // Format the results (flattening the structure where needed)
        const formattedResults = results.map((row, index) => ({
            'sr no': index + 1,
            'company name': row.company_name ?? 'Not Available',
            'company address': row.company_address ?? 'Not Available',
            'pincode': row.pincode ?? 'Not Available',
            'city': row.city ?? 'Not Available',
            'state': row.state ?? 'Not Available',
            'username': row.username ?? 'Not Available',
            'password': row.password ?? 'Not Available',
            'establishment year': row.establishment_year ?? 'Not Available',
            'enrollment date': row.enrollment_date ?? 'Not Available',
            'company type': row.company_type ?? 'Not Available',
            'membership no': row.membership_no ?? 'Not Available',
            'membership type': row.membership_type ?? 'Not Available',
            'business description': row.business_description ?? 'Not Available',
            'telephone1': row.telephone1 ?? 'Not Available',
            'telephone2': row.telephone2 ?? 'Not Available',
            'mobile1': row.mobile1 ?? 'Not Available',
            'mobile2': row.mobile2 ?? 'Not Available',
            'email1': row.email1 ?? 'Not Available',
            'email2': row.email2 ?? 'Not Available',
            'website': row.website ?? 'Not Available',
            'cin no': row.cin_no ?? 'Not Available',
            'pan no': row.pan_no ?? 'Not Available',
            'gst no': row.gst_no ?? 'Not Available',
            'export impo no': row.expo_impo_no ?? 'Not Available',
            'udyog msme no': row.udyog_msme_no ?? 'Not Available',
            'whatsapp': row.whatsapp ?? 'Not Available',
            'get direction link': row.get_direction_link ?? 'Not Available',
            'status': row.status === "1" ? 'active' : 'inactive',
            'persons name': row.person_names ?? 'Not Available',
            'designations': row.designations ?? 'Not Available',
            'dobs': row.all_dobs ?? 'Not Available',
            'blood groups': row.ablood_groups ?? 'Not Available',
            'genders': row.genders ?? 'Not Available',
            'castes': row.castes ?? 'Not Available',
            'marital statuses': row.marital_statuses ?? 'Not Available',
            'pan nos': row.pan_nos ?? 'Not Available',
            'mobile nos': row.mobile_nos ?? 'Not Available',
            'emails': row.emails ?? 'Not Available',
            'is nominees': row.is_nominees ?? 'Not Available',
            'food preferences': row.food_preferences ?? 'Not Available'
        }));

        // If formattedResults is empty after processing
        if (formattedResults.length === 0) {
            return res.status(404).json({ message: 'No formatted data to export' });
        }

        const ws = XLSX.utils.json_to_sheet(formattedResults);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Company Data");

        // Write the Excel file into a buffer (not directly saving to disk)
        const fileBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });

        // Set headers for downloading the file
        res.setHeader('Content-Disposition', 'attachment; filename="company_data.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Length', fileBuffer.length);  // Set content length

        // Send the file buffer as a response
        res.send(fileBuffer);

    } catch (err) {
        console.error("Error generating Excel file:", err.message);
        res.status(500).json({ message: 'Error generating Excel file' });
    }
};
