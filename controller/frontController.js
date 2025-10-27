import pool from "../db.js";
import he from "he";
import XLSX from 'xlsx';
export const get_view_report = async (req, res) => {
    if (!req.session.is_otp_verified) {
        return res.redirect('/pass/report/login');
    }
    try {
        const query = `
      SELECT 
        SUM(eb.no_of_persons) AS no_of_persons,
        eb.event_id,
        ue.event_name,
        SUM(eb.no_of_person_left) AS no_of_person_left,
        SUM(eb.refund_member_count) AS refund_member_count
      FROM event_booking eb
      LEFT JOIN upcoming_events ue ON ue.id = eb.event_id
      LEFT JOIN company_details c ON c.company_id = eb.company_id
      GROUP BY eb.event_id, ue.event_name
      ORDER BY MAX(eb.created_at) DESC;
    `;

        const [rows] = await pool.query(query);
        res.render("report", { events_data: rows });
    } catch (err) {
        console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
};

export const get_general_report = async (req, res) => {
    try {
        const query1 = `SELECT * FROM  upcoming_events`;
        const [events_list] = await pool.query(query1);
        const query2 = `
      SELECT 
        MAX(gp.id) AS id,
        gp.c_name,
        gp.event_id,
        SUM(gp.no_of_person) AS no_of_person,
        SUM(gp.no_of_person_left) AS no_of_person_left,
        ue.event_name,
        ue.event_date
      FROM general_pass gp
      LEFT JOIN upcoming_events ue ON ue.id = gp.event_id
      GROUP BY ue.id, gp.c_name, gp.event_id, ue.event_name, ue.event_date
    `;

        const [rawResults] = await pool.query(query2);
        const event_name = rawResults.map(row => ({
            ...row,
            c_name: he.decode(row.c_name),
            event_name: he.decode(row.event_name),
        }));
        res.render("general_report", { events_list, event_name });
    } catch (err) {
        console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
}

export const reportLogin = async (req, res) => {
    if (req.session && req.session.is_otp_verified) {
        return res.redirect('/pass/person/view/report');
    }
    return res.render('otp/otp');

}

export const list = async (req, res) => {
    if (!req.session.is_otp_verified) {
        return res.redirect('/pass/report/login');
    }

    return res.render('list');
}

export const otpVerified = async (req, res) => {
    const { otp1, otp2, otp3, otp4, otp5, otp6 } = req.body;
    const otp = `${otp1}${otp2}${otp3}${otp4}${otp5}${otp6}`;
    if (otp === process.env.REPORT_OTP) {
        req.session.is_otp_verified = true;
        return res.redirect('list');
        // return res.redirect('/pass/person/view/report');
    } else {
        return res.render('otp/otp', { error: 'Invalid OTP, please try again.' });
    }
}

export const export_person_report = async (req, res) => {
    try {
        const event_id = req.params.id; // Capture event_id from the URL parameters

        // Check if event_id is valid
        if (!event_id || (typeof event_id !== 'string' && typeof event_id !== 'number')) {
            return res.status(400).json({ message: 'Invalid event_id' });
        }

        // SQL Query to match the PHP data you want in Excel
        let query = `
            SELECT 
                c.company_name, 
                eb.pass_details, 
                eb.pass_mobile_no, 
                eb.no_of_persons, 
                eb.refund_member_count, 
                eb.no_of_person_left, 
                eb.member_snacks_count_left, 
                eb.member_food_count_left, 
                eb.member_gift_count_left
            FROM event_booking eb
            LEFT JOIN upcoming_events ue ON ue.id = eb.event_id
            LEFT JOIN company_details c ON c.company_id = eb.company_id
            WHERE eb.event_id = ?
            ORDER BY eb.created_at DESC
        `;

        // Execute the query using the pool
        const [results] = await pool.query(query, [event_id]);

        // If no results, send a response
        if (results.length === 0) {
            return res.status(404).json({ message: 'No data found for the given event_id' });
        }

        // Format data as required for Excel export (Mapping refund_member_count to Remaining/Refunded)
        const formattedResults = results.map((row, index) => ({
            "Sr. No.": index + 1,
            "Company Name": row.company_name,
            "Person Name": row.pass_details,
            "Mobile Number": row.pass_mobile_no,
            "Total Person": row.no_of_persons,
            "Company Refunded": row.refund_member_count === '1' ? 'Remaining' : 'Refunded',
            "Persons Left": row.no_of_person_left,
            "Snacks Left": row.member_snacks_count_left,
            "Food Left": row.member_food_count_left,
            "Gift Left": row.member_gift_count_left
        }));

        // Convert the results into a worksheet
        const ws = XLSX.utils.json_to_sheet(formattedResults, { header: Object.keys(formattedResults[0]) });

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Event Data");

        // Generate a dynamic filename based on the event_id
        const fileName = `exported_persons_pass_data_event_${event_id}.xlsx`;

        // Write the Excel file to disk
        XLSX.writeFile(wb, fileName);

        // Send the file path or file download to the client
        res.download(fileName, fileName, (err) => {
            if (err) {
                console.error('Error during file download:', err);
            }
        });

    } catch (err) {
        console.error("Error generating Excel file:", err.message);
        res.status(500).json({ message: 'Error generating Excel file' });
    }
};